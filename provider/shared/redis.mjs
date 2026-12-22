import net from "node:net";
import tls from "node:tls";
const COMMAND_TIMEOUT_MS = 2500;
class LightweightRedisClient {
  constructor() {
    this.url = null;
    this.lastUrlStr = "";
    this.socket = null;
    this.connected = false;
    this.connecting = null;
    this.queue = [];
    this.buffer = Buffer.alloc(0);
    this.lastFailAt = 0;
  }
  getUrl() {
    const raw = process.env.REDIS_URL || "";
    if (!raw) return null;
    if (raw !== this.lastUrlStr) {
      this.lastUrlStr = raw;
      try {
        this.url = new URL(raw);
      } catch {
        this.url = null;
      }
    }
    return this.url;
  }
  isConfigured() {
    return this.getUrl() !== null;
  }
  encodeCommand(args) {
    let out = `*${args.length}\r
`;
    for (const arg of args) {
      const str = String(arg);
      const byteLen = Buffer.byteLength(str, "utf8");
      out += `$${byteLen}\r
${str}\r
`;
    }
    return Buffer.from(out, "utf8");
  }
  parseNext() {
    if (this.buffer.length < 3) return { parsed: false };
    const prefix = String.fromCharCode(this.buffer[0]);
    const lineEnd = this.buffer.indexOf("\r\n");
    if (lineEnd === -1) return { parsed: false };
    const header = this.buffer.subarray(1, lineEnd).toString("utf8");
    if (prefix === "+") {
      this.buffer = this.buffer.subarray(lineEnd + 2);
      return { parsed: true, value: header };
    }
    if (prefix === "-") {
      this.buffer = this.buffer.subarray(lineEnd + 2);
      return { parsed: true, error: new Error(header) };
    }
    if (prefix === ":") {
      this.buffer = this.buffer.subarray(lineEnd + 2);
      return { parsed: true, value: Number(header) };
    }
    if (prefix === "$") {
      const len = Number(header);
      if (len === -1) {
        this.buffer = this.buffer.subarray(lineEnd + 2);
        return { parsed: true, value: null };
      }
      const totalNeeded = lineEnd + 2 + len + 2;
      if (this.buffer.length < totalNeeded) return { parsed: false };
      const strVal = this.buffer.subarray(lineEnd + 2, lineEnd + 2 + len).toString("utf8");
      this.buffer = this.buffer.subarray(totalNeeded);
      return { parsed: true, value: strVal };
    }
    if (prefix === "*") {
      const count = Number(header);
      if (count <= 0) {
        this.buffer = this.buffer.subarray(lineEnd + 2);
        return { parsed: true, value: [] };
      }
      const saved = this.buffer;
      this.buffer = this.buffer.subarray(lineEnd + 2);
      const items = [];
      for (let i = 0; i < count; i++) {
        const sub = this.parseNext();
        if (!sub.parsed) {
          this.buffer = saved;
          return { parsed: false };
        }
        items.push(sub.value);
      }
      return { parsed: true, value: items };
    }
    this.resetSocket(new Error("Invalid RESP frame"));
    return { parsed: false };
  }
  drainBuffer() {
    while (this.queue.length > 0 && this.buffer.length > 0) {
      const res = this.parseNext();
      if (!res.parsed) break;
      const pending = this.queue.shift();
      clearTimeout(pending.timer);
      if (res.error) pending.reject(res.error);
      else pending.resolve(res.value);
    }
  }
  resetSocket(err) {
    const sock = this.socket;
    this.socket = null;
    this.connected = false;
    this.connecting = null;
    this.buffer = Buffer.alloc(0);
    if (sock && !sock.destroyed) {
      sock.destroy();
    }
    this.failAll(err);
  }
  failAll(err) {
    while (this.queue.length > 0) {
      const p = this.queue.shift();
      clearTimeout(p.timer);
      p.reject(err);
    }
  }
  async ensureConnected() {
    const u = this.getUrl();
    if (!u) return false;
    if (this.connecting) return this.connecting;
    if (this.connected && this.socket && !this.socket.destroyed) return true;
    if (Date.now() - this.lastFailAt < 5e3) return false;
    this.connecting = new Promise((resolve) => {
      const port = Number(u.port) || 6379;
      const host = u.hostname || "127.0.0.1";
      const isTls = u.protocol === "rediss:";
      const sock = isTls ? tls.connect({ host, port, servername: host }) : net.createConnection({ host, port });
      const connectTimer = setTimeout(() => {
        sock.destroy();
        this.lastFailAt = Date.now();
        this.connecting = null;
        resolve(false);
      }, COMMAND_TIMEOUT_MS);
      sock.on("connect", async () => {
        clearTimeout(connectTimer);
        this.socket = sock;
        this.buffer = Buffer.alloc(0);
        const password = decodeURIComponent(u.password || "");
        const username = decodeURIComponent(u.username || "");
        const dbPath = u.pathname?.replace("/", "");
        try {
          if (password) {
            if (username && username !== "default") {
              await this.sendRaw(["AUTH", username, password]);
            } else {
              await this.sendRaw(["AUTH", password]);
            }
          }
          if (dbPath && Number.isFinite(Number(dbPath)) && Number(dbPath) > 0) {
            await this.sendRaw(["SELECT", Number(dbPath)]);
          }
          this.connected = true;
          this.connecting = null;
          resolve(true);
        } catch {
          this.lastFailAt = Date.now();
          this.resetSocket(new Error("Redis auth/select failed"));
          resolve(false);
        }
      });
      sock.on("data", (chunk) => {
        if (sock !== this.socket) return;
        this.buffer = Buffer.concat([this.buffer, chunk]);
        this.drainBuffer();
      });
      sock.on("error", (err) => {
        if (sock !== this.socket && this.socket !== null) return;
        clearTimeout(connectTimer);
        this.lastFailAt = Date.now();
        this.resetSocket(err);
        resolve(false);
      });
      sock.on("close", () => {
        if (sock !== this.socket) return;
        this.resetSocket(new Error("Redis socket closed"));
      });
    });
    return this.connecting;
  }
  sendRaw(args) {
    return new Promise((resolve, reject) => {
      if (!this.socket || this.socket.destroyed) {
        return reject(new Error("Socket not connected"));
      }
      const timer = setTimeout(() => {
        this.resetSocket(new Error("Redis command timeout"));
      }, COMMAND_TIMEOUT_MS);
      this.queue.push({ resolve, reject, timer });
      this.socket.write(this.encodeCommand(args));
    });
  }
  async exec(args) {
    if (!this.isConfigured()) return null;
    const ok = await this.ensureConnected();
    if (!ok) return null;
    try {
      return await this.sendRaw(args);
    } catch {
      return null;
    }
  }
}
const redisClient = new LightweightRedisClient();
async function redisGet(key) {
  const res = await redisClient.exec(["GET", `provider:${key}`]);
  return typeof res === "string" ? res : null;
}
async function redisSet(key, value, ttlMs) {
  const px = Math.max(1e3, Math.ceil(ttlMs));
  const res = await redisClient.exec(["SET", `provider:${key}`, value, "PX", px]);
  return res === "OK";
}
async function redisDel(...keys) {
  if (!keys.length) return;
  await redisClient.exec(["DEL", ...keys.map((k) => `provider:${k}`)]);
}
async function redisKeys(pattern) {
  const res = await redisClient.exec(["KEYS", `provider:${pattern}`]);
  if (!Array.isArray(res)) return [];
  return res.map((k) => String(k).replace(/^provider:/, ""));
}
function isRedisConfigured() {
  return redisClient.isConfigured();
}
export {
  isRedisConfigured,
  redisDel,
  redisGet,
  redisKeys,
  redisSet
};
