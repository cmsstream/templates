"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function NotFound() {
  const { t } = useSite();
  return (
    <div className="mag-page-head" style={{ minHeight: "50vh" }}>
      <h1 className="mag-display mag-d1">{t.lost}</h1>
      <p><Link href="/" className="mag-link mag-small-caps">{t.goHome}</Link></p>
    </div>
  );
}
