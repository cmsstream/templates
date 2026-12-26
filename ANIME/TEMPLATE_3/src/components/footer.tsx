// Footer: one bar on the surface color (extra space on phones for the tab bar).
import Link from "next/link";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import type { Words } from "@/kit/text";

const Footer = ({ site, t }: { site: Site; t: Words }) => (
  <footer className="mt-10 w-full bg-card px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 text-sm text-muted-foreground md:pb-6">
    <div className="mx-auto flex max-w-[1600px] flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-between">
      <p className="font-semibold text-foreground">&copy; {new Date().getFullYear()} {site.name}</p>
      <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2" aria-label={t.legal}>
        <Link href="/me" prefetch={false} className="hover:text-foreground">{t.account}</Link>
        <Link href="/report" prefetch={false} className="hover:text-foreground">{t.report}</Link>
        <Link href="/legal" prefetch={false} className="hover:text-foreground">{t.legal}</Link>
        <a href={`mailto:${site.contact}`} className="hover:text-foreground">{t.contact}</a>
      </nav>
      <SocialLinks site={site} className="justify-center" />
      <p className="text-xs">
        {t.dataFrom} <a href="https://anilist.co" className="underline" rel="noopener" target="_blank">AniList</a>
      </p>
    </div>
  </footer>
);

export default Footer;
