"use client";
// The video ad (VAST) before the player of the source: the visitor presses play, sees the ad, then the player loads. Nothing is inside or
// over the player itself. Without a video ad in the CMS, the player shows at once.
import { Play } from "lucide-react";
import { useState } from "react";
import { allowed, useVideoAd } from "@/kit/ads";
import type { Ad } from "@/kit/cms";
import { VideoAd, type VideoAdWords } from "@/kit/video-ad";

export function PreRoll({ ads, poster, label, t, children }: { ads?: Ad[]; poster: string; label: string; t: VideoAdWords; children: React.ReactNode }) {
  const ad = useVideoAd(ads);
  const [step, setStep] = useState<"start" | "ad" | "player">("start");
  const [playing, setPlaying] = useState<Ad | null>(null);
  if (step === "player" || !ads?.some((item) => item.place === "video_start")) return children;
  if (step === "ad" && playing) return <VideoAd t={t} ad={playing} onDone={() => setStep("player")} />;
  const start = () => {
    if (!ad || !allowed(ad)) return setStep("player");
    setPlaying(ad);
    setStep("ad");
  };
  return (
    <button type="button" onClick={start} aria-label={label} className="kit-on-media absolute inset-0 grid size-full cursor-pointer place-items-center border-0 bg-black p-0">
      {poster && <img src={poster} alt="" width={1280} height={720} className="absolute inset-0 size-full object-cover" />}
      <span className="relative grid size-16 place-items-center rounded-full bg-black/70 text-white"><Play className="size-8" fill="currentColor" aria-hidden="true" /></span>
    </button>
  );
}
