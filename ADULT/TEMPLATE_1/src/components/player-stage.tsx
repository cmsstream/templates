import { VideoOff } from "lucide-react";
import Link from "@/components/link";
import type { T } from "@/lib/words";

/** One playable address of a video. Empty today: a later task fills it. */
export type Source = { url: string; type?: string; label?: string };

/** The big stage of the title page. With sources it is a real video; without, an honest "no source yet" state. */
export function PlayerStage({ sources, poster, reportHref, t }: { sources: Source[]; poster: string; reportHref: string; t: T }) {
  const playable = sources.length > 0;
  return (
    <div
      role="region" aria-label={t.playerLabel} data-ad-click={playable ? "video" : undefined}
      className="relative aspect-video w-full overflow-hidden rounded-[var(--r)] bg-black"
    >
      {playable ? (
        <video controls preload="metadata" poster={poster || undefined} className="size-full bg-black">
          {sources.map((source) => <source key={source.url} src={source.url} type={source.type} title={source.label} />)}
        </video>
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
