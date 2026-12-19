"use client";
import { useState } from "react";
import { useSite } from "@/components/site-context";

/** A report goes to the CMS: broken video, copyright complaint, or a different question. */
export default function ReportForm({ title, catalog }: { title: string | null; catalog: string }) {
  const { t } = useSite();
  const [state, setState] = useState<"" | "busy" | "sent" | "bad" | "many">("");
  const [kind, setKind] = useState(title ? "broken" : "other");
  if (state === "sent") return <p role="status" className="mag-lead" style={{ paddingTop: "3rem" }}>{t.sent}</p>;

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
    <form onSubmit={send} style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: "36rem" }}>
      <header className="mag-page-head" style={{ paddingBottom: 0 }}>
        <h1 className="mag-display mag-d1">{t.report}</h1>
        <p className="mag-body">{t.reportHelp}</p>
      </header>
      {(state === "bad" || state === "many") && (
        <p role="alert" style={{ borderInlineStart: "3px solid var(--brand)", paddingInlineStart: "1rem" }}>
          {state === "many" ? t.too_many_attempts : t.failed}
        </p>
      )}
      <label className="mag-small-caps" style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>{t.kind}
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className="mag-form-field" style={{ fontSize: "1rem", textTransform: "none", letterSpacing: 0 }}>
          <option value="broken">{t.broken}</option>
          <option value="complaint">{t.complaint}</option>
          <option value="other">{t.other}</option>
        </select>
      </label>
      {kind === "complaint" && (
        <label className="mag-small-caps" style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>{t.contactHelp}
          <input name="contact" type="email" autoComplete="email" maxLength={200} required className="mag-form-field" style={{ fontSize: "1rem" }} />
        </label>
      )}
      <label className="mag-small-caps" style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>{t.message}
        <textarea name="message" rows={6} maxLength={2000} required className="mag-form-field" style={{ fontSize: "1rem", textTransform: "none", letterSpacing: 0 }} />
      </label>
      <button className="mag-submit" style={{ alignSelf: "flex-start" }} disabled={state === "busy"}>{t.send}</button>
    </form>
  );
}
