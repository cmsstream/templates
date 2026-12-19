// The stage of the video page. Streaming is not part of this template yet: `sources` is empty, and the stage says so.
// A later task only passes sources; nothing here pretends that a video plays.
import { VideoOff } from "lucide-react";

export type Source = { url: string; label: string; type?: string };

export function PlayerStage({ sources, poster, label, empty }: { sources: Source[]; poster: string; label: string; empty: string }) {
  return (
    <div className="xv-stage" role="region" aria-label={label} data-ad-click="video">
      {sources.length > 0 ? (
        <video controls preload="none" poster={poster || undefined} playsInline>
          {sources.map((s) => <source key={s.url} src={s.url} type={s.type} />)}
        </video>
      ) : (
        <>
          {poster && <img className="xv-stage-bg" src={poster} alt="" width={1280} height={720} />}
          <div className="xv-stage-msg kit-on-media">
            <VideoOff size={30} aria-hidden />
            <p>{empty}</p>
          </div>
        </>
      )}
    </div>
  );
}
