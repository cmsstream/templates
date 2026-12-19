"use client";
import { useState } from "react";
import { useSite } from "@/components/site-context";

const field = "cx-field w-full py-2.5";

/** A report goes to the CMS: broken video, copyright complaint, or a different question. */
export default function ReportForm({ title, catalog }: { title: string | null; catalog: string }) {
  const { t } = useSite();
  const [state, setState] = useState<"" | "busy" | "sent" | "bad" | "many">("");
  const [kind, setKind] = useState(title ? "broken" : "other");
  if (state === "sent") return <div className="cx-wrap cx-section"><p role="status" className="cx-empty m-0 text-lg">{t.sent}</p></div>;

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = { ...Object.fromEntries(new FormData(event.currentTarget)), title, catalog };
    setState("busy");
    const response = await fetch("/api/report", {
      method: "POST", body: JSON.stringify(data), headers: { "Content-Type": "application/json" },
    }).catch(() => null);
    setState(response?.ok ? "sent" : response?.status === 429 ? "many" : "bad");
  }

  return (
    <div className="cx-wrap cx-section"><form onSubmit={send} className="flex flex-col gap-5 max-w-xl">
      <h1 className="cx-head">{t.report}</h1>
      <p className="cx-muted m-0">{t.reportHelp}</p>
      {(state === "bad" || state === "many") && (
        <p role="alert" className="border-2 border-[var(--brand)] px-3 py-2 text-foreground">
          {state === "many" ? t.too_many_attempts : t.failed}
        </p>
      )}
      <label className="flex flex-col gap-2 font-medium">{t.kind}
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
          <option value="broken">{t.broken}</option>
          <option value="complaint">{t.complaint}</option>
          <option value="other">{t.other}</option>
        </select>
      </label>
      {kind === "complaint" && (
        <label className="flex flex-col gap-2 font-medium">{t.contactHelp}
          <input name="contact" type="email" autoComplete="email" maxLength={200} required className={field} />
        </label>
      )}
      <label className="flex flex-col gap-2 font-medium">{t.message}
        <textarea name="message" rows={6} maxLength={2000} required className={field} />
      </label>
      <button className="cx-btn self-start" disabled={state === "busy"}>{t.send}</button>
    </form></div>
  );
}
