import Link from "next/link";
import type { Site } from "@/kit/cms";
import type { Words } from "@/lib/text";

const Footer = ({ site, t }: { site: Site; t: Words }) => (
  <footer className="w-full bg-base-300 shadow-xl p-5 flex flex-col items-center gap-4 text-sm text-gray-300">
    <p className="font-semibold text-gray-100">{site.name}</p>
    <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
      <Link href="/me" prefetch={false} className="hover:text-white">{t.account}</Link>
      <Link href="/report" prefetch={false} className="hover:text-white">{t.report}</Link>
      <Link href="/legal" prefetch={false} className="hover:text-white">{t.legal}</Link>
      <a href={`mailto:${site.contact}`} className="hover:text-white">{t.contact}</a>
    </nav>
    <p className="text-xs text-gray-400">
      Data: <a href="https://anilist.co" className="underline" rel="noopener" target="_blank">AniList</a>
    </p>
  </footer>
);

export default Footer;
