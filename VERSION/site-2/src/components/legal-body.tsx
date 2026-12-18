"use client";
import Container from "@/components/container";
import { useSite } from "@/components/site-context";

/** The legal page of the website (both builds). */
export function LegalBody() {
  const { site, t } = useSite();
  if (!site) return null;
  return (
    <Container className="pt-28 pb-16 min-h-[70vh] flex flex-col gap-4 max-w-3xl">
      <h1 className="text-2xl md:text-3xl font-bold">{t.legal}</h1>
      {site.legal && <p className="whitespace-pre-line text-muted-foreground leading-relaxed" dir="auto">{site.legal}</p>}
      <p>{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </Container>
  );
}
