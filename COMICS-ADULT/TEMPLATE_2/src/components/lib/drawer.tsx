import { BookCopy, Heart, Home, Library, X } from "lucide-react";
import Link from "@/components/link";
import type { Publisher } from "@/catalog";
import type { Site } from "@/kit/cms";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { mainIsDark } from "@/kit/seo";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";
import { Cover } from "./media";
import { DrawerClose, NavLink } from "./nav-link";

/** The permanent left drawer (a popover on a phone): name, main places, the publishers as libraries, theme switch.
 * libraries: null while the static build still loads them (no "no libraries" text yet). */
export function Drawer({ site, t, w, libraries }: { site: Site; t: Words; w: MyWords; libraries: Publisher[] | null }) {
  const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true } as const;
  return (
    <aside id="drawer" popover="auto" className="lb-drawer" aria-label={t.menu}>
      <DrawerClose />
      <div className="lb-drawer-head">
        <Link href="/" className="lb-brand">
          {site.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={site.logo_url} alt={site.name} width={160} height={32} />
          ) : (
            <span dir="auto">{site.name}</span>
          )}
        </Link>
        <button type="button" className="lb-ib lb-only-compact" popoverTarget="drawer" popoverTargetAction="hide" aria-label={t.close}>
          <X {...icon} />
        </button>
      </div>
      <nav className="lb-drawer-nav" aria-label={t.menu}>
        <NavLink href="/"><Home {...icon} />{t.home}</NavLink>
        <NavLink href="/series"><Library {...icon} />{w.allSeries}</NavLink>
        <NavLink href="/issues"><BookCopy {...icon} />{w.issues}</NavLink>
        <p className="lb-drawer-label">{w.libraries}</p>
        {libraries?.length === 0 && <p className="lb-drawer-empty">{w.noLibraries}</p>}
        {libraries?.map((library) => (
          <NavLink key={library.id} href={`/library/${library.id}`} prefix>
            <span className="lb-lib-pic"><Cover src={library.image} alt="" width={20} height={20} className="lb-lib-img" /></span>
            <span className="lb-nav-text" dir="auto">{library.name}</span>
          </NavLink>
        ))}
        <NavLink href="/me"><Heart {...icon} />{t.account}</NavLink>
      </nav>
      <div className="lb-drawer-foot">
        <LanguageMenu t={t} className="lb-ib" />
        <ModeToggle t={t} mainIsDark={mainIsDark(site)} className="lb-ib" />
      </div>
    </aside>
  );
}
