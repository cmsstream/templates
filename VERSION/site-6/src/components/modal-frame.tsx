"use client";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useSite } from "@/components/site-context";

/** A native dialog over the page. The address is the one of the title (intercepting route): Back or Escape closes it. */
export function ModalFrame({ labelledBy, children }: { labelledBy: string; children: React.ReactNode }) {
  const { t } = useSite();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const before = document.activeElement as HTMLElement | null;
    const scroll = document.documentElement.style.overflow;
    if (!el.open) el.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = scroll;
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} className="nf-modal" aria-labelledby={labelledBy}
      onClose={() => router.back()}
      onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
      <div className="relative overflow-y-auto overscroll-contain" style={{ maxHeight: "inherit" }}>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={t.close} title={t.close}
          className="kit-on-media absolute end-3 top-3 z-20 grid size-10 place-items-center rounded-full bg-black/70 hover:bg-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
          <X className="size-5" aria-hidden="true" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
