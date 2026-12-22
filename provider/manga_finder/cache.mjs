// Disk cache of the manga pictures: one file for each address (sha256 name); the least recently used files go first
// when over the limit.
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PICTURE_FILE = /^[0-9a-f]{64}$/;

export class DiskCache {
  constructor(folder, maxMb = 8000) {
    // The folder is made on the first picture (put): building the provider never needs the disk.
    this.folder = folder;
    this.maxBytes = maxMb * 1024 * 1024;
    this._size = this._files().reduce((sum, file) => sum + this._sizeOf(file), 0);
  }

  _files() {
    try {
      return readdirSync(this.folder).filter((name) => PICTURE_FILE.test(name)).map((name) => join(this.folder, name));
    } catch {
      return [];
    }
  }

  _sizeOf(file) {
    try {
      return statSync(file).size;
    } catch {
      return 0;
    }
  }

  _file(key) {
    return join(this.folder, createHash("sha256").update(key).digest("hex"));
  }

  /** The bytes of one picture (it is touched: the most recently used files stay), or null. */
  get(key) {
    const file = this._file(key);
    let data;
    try {
      data = readFileSync(file);
    } catch {
      return null;
    }
    try {
      const now = new Date();
      utimesSync(file, now, now);
    } catch {
      // a read-only filesystem: still a hit
    }
    return data;
  }

  put(key, data) {
    const file = this._file(key);
    let old = 0;
    try {
      old = statSync(file).size;
    } catch {
      old = 0;
    }
    const tmp = join(this.folder, `.tmp-${process.pid}-${randomBytes(6).toString("hex")}`);
    try {
      mkdirSync(this.folder, { recursive: true });
      writeFileSync(tmp, data);
      renameSync(tmp, file);
    } catch {
      try {
        rmSync(tmp, { force: true });
      } catch {
        // ignore
      }
      return;
    }
    this._size += data.length - old;
    if (this._size > this.maxBytes) this._evict();
  }

  _evict() {
    const files = this._files()
      .map((file) => ({ file, time: (() => { try { return statSync(file).mtimeMs; } catch { return 0; } })() }))
      .sort((a, b) => a.time - b.time);
    const target = Math.floor(this.maxBytes * 0.8);
    for (const { file } of files) {
      if (this._size <= target) break;
      try {
        const size = statSync(file).size;
        rmSync(file, { force: true });
        this._size -= size;
      } catch {
        // ignore
      }
    }
  }

  get size() {
    return this._size;
  }
}
