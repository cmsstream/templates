// The media-library frame: permanent drawer on the left, content on the right. The two builds use it: the server
// layout gives the publishers, the static layout (components/static-frame.tsx) loads them in the browser.
import Link from "@/components/link";
import type { Publisher } from "@/catalog";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";
import { Drawer } from "./drawer";

// The poster size of the visitor, before the page paints (no jump).
export const POSTER_SCRIPT = "try{var s=Number(localStorage.getItem('lb:poster'));if(s>=110&&s<=260)document.documentElement.style.setProperty('--poster-w',s+'px')}catch(e){}";

export function Frame({ site, t, w, libraries, script, children }: {
  site: Site; t: Words; w: MyWords; libraries: Publisher[] | null; script?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="lb">
      {script}
      <Drawer site={site} t={t} w={w} libraries={libraries} />
      <div className="lb-main">
        <main id="content" className="lb-content">{children}</main>
        <footer className="lb-footer">
          <span dir="auto">{site.name}</span>
          <Link href="/legal">{t.legal}</Link>
          <Link href="/report">{t.report}</Link>
          <SocialLinks site={site} />
          <span className="lb-grow" />
          <span>{t.dataFrom} Comic Vine</span>
        </footer>
      </div>
    </div>
  );
}
