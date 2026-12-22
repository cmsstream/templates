import { VideoOff } from "lucide-react";
import { PreRoll } from "@/components/pre-roll";
import type { Ad } from "@/kit/cms";
import { EmbedFrame } from "@/kit/player-loading";
import Link from "@/components/link";
import type { T } from "@/lib/words";

/** The big stage of the title page: the player of the source in a frame. Their terms: nothing covers it, crops it or blocks its ads.
 *  Without a player, an honest "no source yet" state. */
export function PlayerStage({ player, ads, poster, reportHref, t }: { player: string; ads?: Ad[]; poster: string; reportHref: string; t: T }) {
  return (
    <div
      role="region" aria-label={t.playerLabel}
      className="relative aspect-video w-full overflow-hidden bg-black"
    >
      {player ? (
        <PreRoll ads={ads} poster={poster} label={t.playerLabel} t={t}>
          <EmbedFrame key={player} src={player} title={t.playerLabel} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 size-full border-0" />
        </PreRoll>
      ) : (
        <>
          {poster && <img src={poster} alt="" width={1280} height={720} className="absolute inset-0 size-full object-cover opacity-30 blur-[2px]" />}
          <div className="kit-on-media absolute inset-0 grid place-items-center p-4 text-center text-white">
            <div className="grid justify-items-center gap-3">
              <VideoOff className="size-10 opacity-80" aria-hidden="true" />
              <p className="max-w-sm text-sm font-semibold sm:text-base">{t.noVideoYet}</p>
              <Link href={reportHref} className="inline-flex min-h-11 items-center rounded-[var(--r)] border border-white/40 px-4 text-sm font-semibold hover:bg-white/10">{t.report}</Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
