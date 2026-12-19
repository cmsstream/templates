"use client";
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** A link of the left drawer. aria-current marks the place of the visitor. */
export function NavLink({ href, prefix = false, children }: { href: string; prefix?: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const active = prefix ? path === href || path.startsWith(`${href}/`) : path === href;
  return (
    <Link href={href} className="lb-nav" aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}

/** On a phone the drawer is a popover: it closes after the visitor opens a page. */
export function DrawerClose() {
  const path = usePathname();
  useEffect(() => {
    const drawer = document.getElementById("drawer");
    if (drawer?.matches(":popover-open")) drawer.hidePopover();
  }, [path]);
  return null;
}
