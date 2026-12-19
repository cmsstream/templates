"use client";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

/** The stills of a title in a grid. A still opens in a native dialog: arrows move, Escape closes. */
export function Lightbox({ pictures, name }: { pictures: string[]; name: string }) {
  const { t, language } = useSite();
  const w = myWords(language);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const go = (step: number) => setIndex((i) => (i + step + pictures.length) % pictures.length);
  return (
    <>
      <ul className="mag-gallery">
        {pictures.map((src, i) => (
          <li key={src}>
            <button type="button" aria-label={`${w.openStill} ${i + 1}`} onClick={() => { setIndex(i); dialog.current?.showModal(); }}>
              <span className="mag-still" style={{ aspectRatio: "16/9" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src.replace("/w1280/", "/w500/")} alt={`${name} ${i + 1}`} width={500} height={281} loading="lazy" decoding="async" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className="mag-lightbox" aria-label={`${w.stills}: ${name}`}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(document.documentElement.dir === "rtl" ? -1 : 1); if (e.key === "ArrowLeft") go(document.documentElement.dir === "rtl" ? 1 : -1); }}>
        <div className="mag-lightbox-bar">
          <span className="mag-small-caps mag-num">{index + 1} / {pictures.length}</span>
          <button type="button" className="mag-icon-button" aria-label={t.close} onClick={() => dialog.current?.close()}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="mag-lightbox-stage">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pictures[index]} alt={`${name} ${index + 1}`} width={1280} height={720} />
        </div>
        <div className="mag-lightbox-nav">
          <button type="button" className="mag-link" onClick={() => go(-1)}>
            <ChevronLeft size={16} aria-hidden="true" className="rtl:rotate-180" /> {t.previousShort}
          </button>
          <button type="button" className="mag-link" onClick={() => go(1)}>
            {t.nextShort} <ChevronRight size={16} aria-hidden="true" className="rtl:rotate-180" />
          </button>
        </div>
      </dialog>
    </>
  );
}
