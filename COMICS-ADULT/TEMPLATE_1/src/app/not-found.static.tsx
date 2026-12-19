"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function NotFound() {
  const { t } = useSite();
  return (
    <div className="cf-panel cf-bubble cf-empty">
      <h1>{t.lost}</h1>
      <Link className="cf-btn cf-btn-primary" href="/">{t.goHome}</Link>
    </div>
  );
}
