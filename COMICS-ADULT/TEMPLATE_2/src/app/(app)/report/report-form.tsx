"use client";
import { useState } from "react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

const field = "lb-input";

/** A report goes to the CMS: broken video, copyright complaint, or a different question. */
export default function ReportForm({ title, catalog }: { title: string | null; catalog: string }) {
  const { t, language } = useSite();
  const w = myWords(language);
  const [state, setState] = useState<"" | "busy" | "sent" | "bad" | "many">("");
  const [kind, setKind] = useState(title ? "broken" : "other");
  if (state === "sent") return <p role="status" className="lb-state">{t.sent}</p>;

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
    <form onSubmit={send} className="lb-form">
      <h1 className="lb-form-title">{t.report}</h1>
      <p className="lb-muted">{w.reportHelp}</p>
      {(state === "bad" || state === "many") && (
        <p role="alert" className="lb-alert">
          {state === "many" ? t.too_many_attempts : t.failed}
        </p>
      )}
      <label className="lb-label">{t.kind}
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
          <option value="broken">{w.reportBroken}</option>
          <option value="complaint">{t.complaint}</option>
          <option value="other">{t.other}</option>
        </select>
      </label>
      {kind === "complaint" && (
        <label className="lb-label">{t.contactHelp}
          <input name="contact" type="email" autoComplete="email" maxLength={200} required className={field} />
        </label>
      )}
      <label className="lb-label">{t.message}
        <textarea name="message" rows={6} maxLength={2000} required className={field} />
      </label>
      <button className="lb-btn" data-primary disabled={state === "busy"}>{t.send}</button>
    </form>
  );
}
