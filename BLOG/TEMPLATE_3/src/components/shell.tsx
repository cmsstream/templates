"use client";
// The frame of the blog: the masthead, the ads and the footer around the content of the Worker. #kit-seo always keeps its place in
// the tree and React never writes in it: the HTML and the scripts of a post stay as they are. The share button comes after a post.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Masthead } from "@/components/masthead";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { wordsFor } from "@/kit/text";
import { ShareMenu } from "@/kit/share-menu";
import { applyToPage, loadSite, translatePage } from "@/lib/site";

export function Shell({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState<Site | null>(null);
  const [afterPost, setAfterPost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    loadSite().then((found) => {
      if (!found) return;
      applyToPage(found);
      translatePage(found);
      setAfterPost(document.getElementById("bk-ad"));
      setSite(found);
    });
  }, []);

  const t = wordsFor(site?.language ?? "en");
  return (
    <>
      {site?.age_group === "18" && <AgeGate t={t} />}
      <header className="bk-head">{site && <Masthead site={site} t={t} />}</header>
      {site && <AdPlace label={t.ad} ads={site.ads} place="header" />}
      <main>
        <div id="kit-seo" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />
        {children}
      </main>
      {site && afterPost && createPortal(
        <>
          <p className="bk-share"><ShareMenu t={t} title={document.title.replace(` | ${site.name}`, "")} className="kit-button kit-quiet" /></p>
          <AdPlace label={t.ad} ads={site.ads} place="content" />
        </>, afterPost)}
      {site && <AdPlace label={t.ad} ads={site.ads} place="footer" />}
      <footer className="bk-foot">
        {site && (
          <>
            <a href="/" className="bk-name" dir="auto">{site.name}</a>
            <nav aria-label={t.legal}>
              <a href="/legal">{t.legal}</a>
              <a href={`mailto:${site.contact}`}>{t.contact}</a>
            </nav>
            <SocialLinks site={site} />
          </>
        )}
      </footer>
      {site && <ClickAds ads={site.ads} />}
      {site && <PageScripts ads={site.ads} />}
    </>
  );
}
