"use client";
import { useRouter } from "next/navigation";
import { useRef } from "react";

/** A GET form (it works without JavaScript). With JavaScript a change of a field goes to the new address at once, without a page load. */
export function AutoForm({ action, children, className, label }: { action: string; children: React.ReactNode; className?: string; label?: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  function go() {
    const data = new FormData(form.current!);
    const search = new URLSearchParams();
    for (const [k, v] of data) if (typeof v === "string" && v) search.set(k, v);
    const text = search.toString();
    router.push(text ? `${action}?${text}` : action, { scroll: false });
  }
  return (
    <form ref={form} action={action} method="get" aria-label={label} className={className}
      onChange={go} onSubmit={(e) => { e.preventDefault(); go(); }}>
      {children}
    </form>
  );
}
