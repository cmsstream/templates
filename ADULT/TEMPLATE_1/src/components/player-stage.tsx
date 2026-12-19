import { VideoOff } from "lucide-react";
import Link from "@/components/link";
import { VideoPlayer } from "@/components/video-player";
import type { Stream } from "@/catalog/porn";
import type { T } from "@/lib/words";

/** The big stage of the title page. With streams it is a real video; without, or when none can play, an honest "no source" state. */
export function PlayerStage({ streams, poster, reportHref, t }: { streams: Stream[]; poster: string; reportHref: string; t: T }) {
  return (
    <div
      role="region" aria-label={t.playerLabel} data-ad-click={streams.length ? "video" : undefined}
      className="relative aspect-video w-full overflow-hidden rounded-[var(--r)] bg-black"
    >
      <VideoPlayer streams={streams} poster={poster} label={t.playerLabel}>
        {poster && <img src={poster} alt="" width={1280} height={720} className="absolute inset-0 size-full object-cover opacity-30 blur-[2px]" />}
        <div className="kit-on-media absolute inset-0 grid place-items-center p-4 text-center text-white">
          <div className="grid justify-items-center gap-3">
            <VideoOff className="size-10 opacity-80" aria-hidden="true" />
            <p className="max-w-sm text-sm font-semibold sm:text-base">{t.noVideoYet}</p>
            <Link href={reportHref} className="inline-flex min-h-11 items-center rounded-[var(--r)] border border-white/40 px-4 text-sm font-semibold hover:bg-white/10">{t.report}</Link>
          </div>
        </div>
      </VideoPlayer>
    </div>
  );
}
