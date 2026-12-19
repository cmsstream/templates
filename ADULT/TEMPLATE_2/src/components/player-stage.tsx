// The stage of the video page: the streams of the porn_worker. Without a stream that can play, the stage says so.
import { VideoOff } from "lucide-react";
import type { Stream } from "@/catalog/porn";
import { VideoPlayer } from "@/components/video-player";

export function PlayerStage({ streams, poster, label, empty }: { streams: Stream[]; poster: string; label: string; empty: string }) {
  return (
    <div className="xv-stage" role="region" aria-label={label} data-ad-click="video">
      <VideoPlayer streams={streams} poster={poster} label={label}>
        {poster && <img className="xv-stage-bg" src={poster} alt="" width={1280} height={720} />}
        <div className="xv-stage-msg kit-on-media">
          <VideoOff size={30} aria-hidden />
          <p>{empty}</p>
        </div>
      </VideoPlayer>
    </div>
  );
}
