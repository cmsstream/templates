"use client";
// The frame of all pages: a top bar that is transparent over the big picture, the pages, a quiet footer.
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteProvider } from "@/components/site-context";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  const path = usePathname();
  const player = path.endsWith("/watch"); // the player is a full screen: no bar, no footer
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      {!player && <SiteHeader />}
      {!player && <AdPlace label={t.ad} ads={site.ads} place="header" className="kit-ads pt-[calc(var(--hdr)+0.5rem)]" />}
      <main data-main={mainIsDark(site) ? "dark" : "light"}>{children}</main>
      {!player && (
        <>
          <AdPlace label={t.ad} ads={site.ads} place="footer" />
          <footer className="mt-16 border-t border-border px-[var(--gutter)] py-8 text-sm text-muted-foreground">
            <nav aria-label={site.name} className="flex flex-wrap gap-x-6 gap-y-1">
              <Link className="inline-flex min-h-8 items-center hover:text-foreground hover:underline" href="/legal">{t.legal}</Link>
              <Link className="inline-flex min-h-8 items-center hover:text-foreground hover:underline" href="/report">{t.report}</Link>
              <a className="inline-flex min-h-8 items-center hover:text-foreground hover:underline" href={`mailto:${site.contact}`}>{t.contact}</a>
              <Link className="inline-flex min-h-8 items-center hover:text-foreground hover:underline" href="/me">{m.myList}</Link>
            </nav>
            <SocialLinks site={site} className="mt-3" />
            <p className="mt-4" dir="auto">{site.name}</p>
            <p className="mt-1 text-xs">{t.dataFrom} TMDB, OMDb</p>
          </footer>
        </>
      )}
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
