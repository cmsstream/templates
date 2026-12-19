"use client";
// The player screen of an episode. Streaming is not part of this template yet: `sources` is empty today and the stage
// says so. A later task only fills `sources`. The bar below holds the episode links (children) and the lights switch.
import { Lightbulb, LightbulbOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export type Source = { url: string; label: string };

export function PlayerStage({ sources, poster, reportHref, children }: {
  sources: Source[]; poster: string; reportHref: string; children: React.ReactNode;
}) {
  const { t, language } = useSite();
  const w = myWords(language);
  const [off, setOff] = useState(false);
  useEffect(() => {
    if (!off) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOff(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [off]);
  const first = sources[0];
  return (
    <div className="cb-theater" data-lights={off ? "off" : "on"}>
      {off && <button type="button" className="cb-dim" aria-label={w.lightsOn} onClick={() => setOff(false)} />}
      <div className="cb-stage" role="region" aria-label={w.stage} data-ad-click={first ? "video" : undefined}>
        {first ? (
          <video controls playsInline preload="metadata" poster={poster || undefined} src={first.url} aria-label={first.label} />
        ) : (
          <>
            {poster && <img src={poster} alt="" width={460} height={650} />}
            <div className="cb-stage-note kit-on-media">
              <p>{t.noVideo}</p>
              <a href={reportHref}>{t.report}</a>
            </div>
          </>
        )}
      </div>
      <div className="cb-bar">
        {children}
        <span className="cb-bar-gap" />
        <button type="button" className="cb-btn cb-ghost" aria-pressed={off} onClick={() => setOff(!off)}>
          {off ? <Lightbulb size={16} aria-hidden="true" /> : <LightbulbOff size={16} aria-hidden="true" />}
          {off ? w.lightsOn : w.lightsOff}
        </button>
      </div>
    </div>
  );
}
