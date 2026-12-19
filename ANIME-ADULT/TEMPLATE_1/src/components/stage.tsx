"use client";
import { VideoOff } from "lucide-react";
import { useState } from "react";
import { useSite } from "@/components/site-context";

export type Source = { url: string; label: string; type?: string };

/** The player stage. `sources` is empty today: the stage then says honestly that there is no video. A later task only fills it. */
export function Stage({ sources, backdrop, caption }: { sources: Source[]; backdrop: string; caption: string }) {
  const { t, w } = useSite();
  const [index, setIndex] = useState(0);
  const source = sources[index];
  return (
    <div className="flex flex-col gap-2">
      <div data-ad-click="video" className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        {source ? (
          <video key={source.url} src={source.url} controls playsInline preload="metadata" poster={backdrop || undefined} className="size-full" />
        ) : (
          <>
            {backdrop && <img src={backdrop} alt="" width={1280} height={720} className="absolute inset-0 size-full scale-110 object-cover opacity-30 blur-md" />}
            <div className="kit-on-media absolute inset-0 grid place-items-center p-6 text-center">
              <div className="flex max-w-md flex-col items-center gap-3">
                <VideoOff size={44} aria-hidden="true" className="opacity-80" />
                <p className="text-sm font-semibold opacity-80">{caption}</p>
                <p role="status" className="text-lg font-bold">{t.noVideo}</p>
              </div>
            </div>
          </>
        )}
      </div>
      {sources.length > 1 && (
        <label className="flex items-center gap-2 text-sm font-medium">{w.sourcePick}
          <select value={index} onChange={(e) => setIndex(Number(e.target.value))} className="min-h-11 rounded-lg border bg-card px-3">
            {sources.map((s, i) => <option key={s.url} value={i}>{s.label}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
