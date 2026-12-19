"use client";
import { Flag, MoreVertical, SquareArrowOutUpRight } from "lucide-react";
import Link from "@/components/link";
import type { MyWords } from "@/lib/words";
import { Menu } from "./menu";
import { SaveItem } from "./save-button";

/** The action menu of a poster: open, save, report. It opens with the keyboard (Enter, arrows, Escape). */
export function CardMenu({ w, href, reportHref, item }: {
  w: MyWords; href: string; reportHref: string; item: { id: string; title: string; poster: string };
}) {
  return (
    <Menu
      label={w.moreActions} icon={<MoreVertical size={18} aria-hidden="true" />} className="lb-card-menu" buttonClassName="lb-card-menu-btn"
      panelClassName="lb-card-panel" direction="up" align="end"
    >
      <Link href={href} role="menuitem" className="lb-menu-item"><SquareArrowOutUpRight size={16} aria-hidden="true" />{w.open}</Link>
      <SaveItem item={item} label={w.save} savedLabel={w.saved} />
      <Link href={reportHref} role="menuitem" className="lb-menu-item"><Flag size={16} aria-hidden="true" />{w.reportShort}</Link>
    </Menu>
  );
}
