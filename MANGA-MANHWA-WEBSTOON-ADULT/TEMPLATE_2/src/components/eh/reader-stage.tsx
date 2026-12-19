"use client";
// The reading stage: a framed, centered area with the options row (scale, frame width).
// `pages` is empty today (no source yet): the stage then shows an honest empty state. A later task only fills `pages`.
import { useState } from "react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export type ReaderPage = { src: string; width?: number; height?: number };
type Scale = "screen" | "width" | "original";

export function ReaderStage({ pages, title }: { pages: ReaderPage[]; title: string }) {
  const { language } = useSite();
  const m = myWords(language);
  const [scale, setScale] = useState<Scale>("width");
  const [frame, setFrame] = useState(900);
  return (
    <>
      <div className="eh-opts-row">
        <label>{m.scale}
          <select value={scale} onChange={(e) => setScale(e.target.value as Scale)}>
            <option value="screen">{m.fitScreen}</option>
            <option value="width">{m.fitWidth}</option>
            <option value="original">{m.original}</option>
          </select>
        </label>
        <label>{m.frameWidth}
          <input type="range" min={480} max={1280} step={20} value={frame} onChange={(e) => setFrame(Number(e.target.value))} />
          <output>{frame}px</output>
        </label>
      </div>
      <div className="eh-stage" style={{ ["--frame" as string]: `${frame}px` }} data-scale={scale}>
        {pages.length === 0 ? (
          <p className="eh-stage-empty" role="status">{m.noPages}</p>
        ) : (
          pages.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.src} src={p.src} alt={`${title} ${i + 1} / ${pages.length}`} width={p.width} height={p.height}
              loading={i < 2 ? "eager" : "lazy"} />
          ))
        )}
      </div>
    </>
  );
}
