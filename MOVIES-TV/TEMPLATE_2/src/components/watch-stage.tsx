import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";

export type Source = { url: string; label: string };

/** The letterboxed stage. Today `sources` is empty: it shows an honest "no source yet". A later task fills `sources`. */
export function WatchStage({ sources, poster, t, w }: { sources: Source[]; poster: string; t: Words; w: MyWords }) {
  const first = sources[0];
  return (
    <div className="mag-stage kit-on-media" data-ad-click="video">
      {first ? (
        <video controls preload="metadata" poster={poster || undefined} src={first.url} style={{ width: "100%", height: "100%" }} />
      ) : (
        <p role="status" className="mag-display mag-d3" style={{ color: "#fff" }}>{w.noSource}<span className="sr-only"> {t.noVideo}</span></p>
      )}
    </div>
  );
}
