"use client";
// The servers of one episode: first the direct streams of our sources (as before), then the servers of the movie
// websites for the same title (direct=0: 4K, Orion, Nova, ...). They play when no stream works, or when chosen.
import { useCallback, useEffect, useMemo, useState } from "react";
import { useWatchSource } from "@/kit/watch-source";

export function useAdultSource({ workers, path, ready, language }: {
  workers: string[]; path: string; ready: boolean; language: string;
}) {
  const [picked, setPicked] = useState<"" | "own" | "more">("");
  useEffect(() => { setPicked(""); }, [path]);
  const own = useWatchSource({ workers, path, ready, language });
  // Our sources are asked in two steps: "no stream" counts only when it stays so.
  const ownEmpty = !own.loading && !own.current;
  const [ownDone, setOwnDone] = useState(false);
  useEffect(() => {
    if (!ownEmpty) { setOwnDone(false); return; }
    const timer = setTimeout(() => setOwnDone(true), 300);
    return () => clearTimeout(timer);
  }, [ownEmpty, path]);
  const [showMore, setShowMore] = useState(false);
  const more = useWatchSource({ workers, path: path && `${path}?direct=0`, ready: ready && showMore, language });
  const useMore = !!more.current && (picked === "more" || ownDone);
  useEffect(() => { setShowMore(useMore); }, [useMore]);

  const choices = useMemo(() => [...own.choices, ...more.choices], [own.choices, more.choices]);
  const count = own.choices.length;
  const { choose: chooseOwn, fail: failOwn } = own;
  const { choose: chooseMore, fail: failMore } = more;
  const choose = useCallback((index: number) => {
    setPicked(index < count ? "own" : "more");
    if (index < count) chooseOwn(index);
    else chooseMore(index - count);
  }, [count, chooseOwn, chooseMore]);
  const fail = useCallback((key: string) => { failOwn(key); failMore(key); }, [failOwn, failMore]);

  const current = useMore ? more.current : own.current;
  return {
    choices, current, chosen: useMore ? count + more.chosen : own.chosen, choose, fail,
    loading: own.loading || (!current && (more.loading || (!!more.current && !ownDone))), note: own.note, markEmbed: more.markEmbed,
  };
}
