import Link from "next/link";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import type { Words } from "@/kit/text";

const Footer = ({ site, t }: { site: Site; t: Words }) => (
  <footer className="w-full bg-base-300 shadow-xl p-5 flex flex-col items-center gap-4 text-sm text-muted-foreground">
    <p className="font-semibold text-foreground">{site.name}</p>
    <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
      <Link href="/me" prefetch={false} className="hover:text-foreground">{t.account}</Link>
      <Link href="/report" prefetch={false} className="hover:text-foreground">{t.report}</Link>
      <Link href="/legal" prefetch={false} className="hover:text-foreground">{t.legal}</Link>
      <a href={`mailto:${site.contact}`} className="hover:text-foreground">{t.contact}</a>
    </nav>
    <SocialLinks site={site} className="justify-center" />
    <p className="text-xs text-muted-foreground">
      {t.dataFrom} <a href="https://anilist.co" className="underline" rel="noopener" target="_blank">AniList</a>
    </p>
  </footer>
);

export default Footer;
