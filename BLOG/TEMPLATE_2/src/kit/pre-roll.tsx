"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The video ad (VAST) before the player: the visitor presses Play, sees the ad, then the player loads. Nothing is
// inside or over the player itself. Without a video_start ad in the CMS, the player shows at once.
import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { allowed, useVideoAd } from "./ads";
import type { Ad } from "./cms";
import { VideoAd, type VideoAdWords } from "./video-ad";

export function PreRoll({ ads, poster, label, t, className = "", onReady, children }: {
  ads?: Ad[]; poster: string; label: string; t: VideoAdWords; className?: string;
  /** Called while the player is shown (gate passed, ad done): the player starts its timers then. */
  onReady?: () => void;
  children: React.ReactNode;
}) {
  const ad = useVideoAd(ads);
  const [step, setStep] = useState<"start" | "ad" | "player">("start");
  const [playing, setPlaying] = useState<Ad | null>(null);
  const shown = step === "player" || !ads?.some((item) => item.place === "video_start");
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  // Every render while the player is shown: the owner remembers for which episode (the path) it is ready.
  useEffect(() => { if (shown) readyRef.current?.(); });
  if (shown) return <>{children}</>;
  if (step === "ad" && playing) return <div className={className}><VideoAd t={t} ad={playing} onDone={() => setStep("player")} /></div>;
  const start = () => {
    if (!ad || !allowed(ad)) return setStep("player");
    setPlaying(ad);
    setStep("ad");
  };
  return (
    <div className={`relative ${className}`}>
      <button type="button" onClick={start} aria-label={label} className="kit-on-media absolute inset-0 grid size-full cursor-pointer place-items-center border-0 bg-black p-0">
        {poster && <img src={poster} alt="" width={1280} height={720} className="absolute inset-0 size-full object-cover" />}
        <span className="relative grid size-16 place-items-center rounded-full bg-black/70 text-white"><Play className="size-8" fill="currentColor" aria-hidden="true" /></span>
      </button>
    </div>
  );
}
