"use client";
import Link from "@/components/link";
import { PageBand } from "@/components/cards";
import { useSite } from "@/components/site-context";

export default function NotFound() {
  const { t } = useSite();
  return (
    <>
      <PageBand kicker="404" title={t.lost} />
      <div className="cx-wrap cx-section"><Link href="/" className="cx-btn">{t.goHome}</Link></div>
    </>
  );
}
