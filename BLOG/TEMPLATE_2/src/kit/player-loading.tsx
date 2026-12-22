"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The logo of the website while a video or the player of a source loads.
import { useEffect, useState } from "react";
import { LogoLoader } from "./logo-loader";

/** A <video> that loads: `waiting` shows the logo, `ready` is true from the first picture (show the controls then: before,
 *  the browser draws its own spinner). `url`: a new video starts again. */
export function useBuffering(url: string | undefined) {
  const [waiting, setWaiting] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setWaiting(true);
    setReady(false);
  }, [url]);
  const stop = () => {
    setWaiting(false);
    setReady(true);
  };
  return {
    waiting, ready, stop,
    events: {
      onWaiting: () => setWaiting(true),
      onCanPlay: stop,
      onPlaying: stop,
      // A phone can stop the download until the visitor presses play: without the controls the visitor could not start.
      onSuspend: (event: React.SyntheticEvent<HTMLVideoElement>) => {
        const video = event.currentTarget;
        if (video.paused && !video.currentSrc.startsWith("blob:")) stop();
      },
    },
  };
}

/** The player of a source in a frame. The logo is behind the frame (nothing covers the player) and leaves when it is loaded.
 *  The frame needs a position (absolute or relative) in its className. */
export function EmbedFrame({ title, onLoad, ...props }: React.ComponentProps<"iframe">) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && <LogoLoader size="cover" />}
      <iframe {...props} title={title} onLoad={(event) => { setLoaded(true); onLoad?.(event); }} />
    </>
  );
}
