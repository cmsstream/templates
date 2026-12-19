"use client";
import { Frame } from "@/components/frame";
import { useSite } from "@/components/site-context";
import { Notice } from "@/components/ui";

// Static build (ADR-002): the words come from the settings of the website (the same as the server page).
export default function NotFound() {
  const { t } = useSite();
  return (
    <Frame>
      <h1 className="cb-h1">{t.lost}</h1>
      <Notice text={t.nothing} action={{ label: t.goHome, href: "/" }} />
    </Frame>
  );
}
