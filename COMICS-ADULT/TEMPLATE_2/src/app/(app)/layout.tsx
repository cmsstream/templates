// The media-library frame: permanent drawer on the left, content on the right. It reads the publishers on the server.
import Link from "next/link";
import { Drawer } from "@/components/lib/drawer";
import { context } from "@/lib/context";

// The poster size of the visitor, before the page paints (no jump).
const POSTER_SCRIPT = "try{var s=Number(localStorage.getItem('lb:poster'));if(s>=110&&s<=260)document.documentElement.style.setProperty('--poster-w',s+'px')}catch(e){}";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { site, t, w } = await context();
  return (
    <div className="lb">
      <script dangerouslySetInnerHTML={{ __html: POSTER_SCRIPT }} />
      <Drawer site={site} t={t} w={w} />
      <div className="lb-main">
        <main id="content" className="lb-content">{children}</main>
        <footer className="lb-footer">
          <span dir="auto">{site.name}</span>
          <Link href="/legal">{t.legal}</Link>
          <Link href="/report">{t.report}</Link>
          <span className="lb-grow" />
          <span>{t.dataFrom} Comic Vine</span>
        </footer>
      </div>
    </div>
  );
}
