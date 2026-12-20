// The stage of the video page: the player of the source in a frame. Their terms: nothing covers it, crops it or blocks its ads.
// Without a player, the stage says so.
import { VideoOff } from "lucide-react";

export function PlayerStage({ player, poster, label, empty }: { player: string; poster: string; label: string; empty: string }) {
  return (
    <div className="xv-stage" role="region" aria-label={label} style={player ? { borderRadius: 0 } : undefined}>
      {player ? (
        <iframe src={player} title={label} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 size-full border-0" />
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
