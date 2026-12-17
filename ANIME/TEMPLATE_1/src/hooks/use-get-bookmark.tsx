import { useSite } from "@/components/site-context";
import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// The lists of the visitor stay in the browser (no accounts, no server).
export const GET_BOOKMARKS_KEY = "GET_BOOKMARKS";
const STORAGE_KEY = "lists:bookmarks";
const MAX_BOOKMARKS = 300;
const MAX_HISTORY = 200;

type Props = {
  animeID?: string;
  status?: string;
  page?: number;
  per_page?: number;
  populate?: boolean;
};

export type Bookmark = {
  id: string;
  animeId: string;
  thumbnail: string;
  animeTitle: string;
  status: string;
  created: string;
  updated: string;
  expand: { watchHistory: WatchHistory[] };
};

export type WatchHistory = {
  id: string;
  current: number;
  timestamp: number;
  episodeId?: string;
  episodeNumber: number;
  created: string;
};

const normalize = (status: string) => status.replace(/\s+/g, "_");

export function readBookmarks(): Bookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeBookmarks(list: Bookmark[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_BOOKMARKS)));
  } catch {
    // The storage is full or blocked: the lists stop, the website continues.
  }
}

export const getBookmark = (id: string) => readBookmarks().find((b) => b.id === id) || null;

function useBookMarks({ animeID, status, page = 1, per_page = 20, populate = true }: Props) {
  const queryClient = useQueryClient();
  const { t } = useSite();

  const { data, isLoading } = useQuery({
    queryKey: [GET_BOOKMARKS_KEY, { animeID, status, page, per_page }],
    queryFn: () => {
      const all = readBookmarks().filter(
        (b) => (!animeID || b.animeId === animeID) && (!status || normalize(b.status) === normalize(status)),
      );
      const items = all.slice((page - 1) * per_page, page * per_page);
      return { bookmarks: items.length ? items : null, totalPages: Math.ceil(all.length / per_page) };
    },
    enabled: populate,
  });

  const changed = useCallback(
    () => queryClient.invalidateQueries({ queryKey: [GET_BOOKMARKS_KEY] }),
    [queryClient],
  );

  const createOrUpdateBookMark = useCallback(
    async (
      targetAnimeID: string,
      animeTitle: string,
      animeThumbnail: string,
      targetStatus: string,
      showToast: boolean = true,
    ): Promise<string | null> => {
      if (!targetAnimeID) return null;
      const list = readBookmarks();
      const now = new Date().toISOString();
      const found = list.find((b) => b.animeId === targetAnimeID);
      if (found && found.status === targetStatus) {
        if (showToast) toast.error(t.alreadyInList);
        return found.id;
      }
      const bookmark: Bookmark = found
        ? { ...found, status: targetStatus, animeTitle: animeTitle || found.animeTitle, thumbnail: animeThumbnail || found.thumbnail, updated: now }
        : {
            id: targetAnimeID, animeId: targetAnimeID, animeTitle, thumbnail: animeThumbnail, status: targetStatus,
            created: now, updated: now, expand: { watchHistory: [] },
          };
      writeBookmarks([bookmark, ...list.filter((b) => b.id !== bookmark.id)]);
      if (showToast) toast.success(found ? t.listChanged : t.addedToList);
      changed();
      return bookmark.id;
    },
    [changed, t],
  );

  const syncWatchProgress = useCallback(
    async (
      bookmarkId: string | null,
      _watchedRecordId: string | null,
      episode: { episodeId?: string; episodeNumber: number; current: number; duration: number },
    ): Promise<string | null> => {
      if (!bookmarkId) return null;
      const list = readBookmarks();
      const bookmark = list.find((b) => b.id === bookmarkId);
      if (!bookmark) return null;
      const id = `${bookmarkId}-${episode.episodeNumber}`;
      const record: WatchHistory = {
        id, current: Math.round(episode.current), timestamp: Math.round(episode.duration),
        episodeId: episode.episodeId, episodeNumber: episode.episodeNumber, created: new Date().toISOString(),
      };
      const history = bookmark.expand.watchHistory.filter((w) => w.id !== id);
      bookmark.expand.watchHistory = [record, ...history].slice(0, MAX_HISTORY);
      bookmark.updated = record.created;
      writeBookmarks([bookmark, ...list.filter((b) => b.id !== bookmarkId)]);
      changed();
      return id;
    },
    [changed],
  );

  return {
    bookmarks: data?.bookmarks ?? null,
    syncWatchProgress,
    createOrUpdateBookMark,
    totalPages: data?.totalPages ?? 0,
    isLoading,
  };
}

export default useBookMarks;
