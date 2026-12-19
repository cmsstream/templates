"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function NotFound() {
  const { t } = useSite();
  return (
    <div className="eh-index">
      <h1 className="eh-h1">{t.lost}</h1>
      <div className="eh-box eh-pad eh-empty"><Link href="/" className="eh-btn eh-btn-main">{t.goHome}</Link></div>
    </div>
  );
}
