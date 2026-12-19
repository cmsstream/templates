"use client";
import { useRouter } from "next/navigation";
import { useRef } from "react";

/** A GET form. In the static build, a send goes to the new address without a page load (the server build keeps the plain form). */
export function SoftForm({ action, children, className, role }: { action: string; children: React.ReactNode; className?: string; role?: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  function go(event: React.FormEvent<HTMLFormElement>) {
    if (process.env.NEXT_PUBLIC_STATIC !== "1") return;
    event.preventDefault();
    const search = new URLSearchParams();
    for (const [k, v] of new FormData(form.current!)) if (typeof v === "string" && v) search.set(k, v);
    const text = search.toString();
    router.push(text ? `${action}?${text}` : action);
  }
  return <form ref={form} action={action} method="get" role={role} className={className} onSubmit={go}>{children}</form>;
}
