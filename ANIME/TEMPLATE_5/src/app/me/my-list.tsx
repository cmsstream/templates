"use client";
import AnimeCard from "@/components/anime-card";
import ContinueWatching from "@/components/continue-watching";
import { useSite } from "@/components/site-context";
import useBookMarks from "@/hooks/use-get-bookmark";
import { useFavorites } from "@/kit/favorites";
import { ROUTES } from "@/constants/routes";

/** The lists of the visitor. They stay in this browser. */
export default function MyList() {
  const { t } = useSite();
  const { bookmarks, isLoading } = useBookMarks({ per_page: 300 });
  const { favorites } = useFavorites();
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">{t.account}</h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-prose">{t.localNote}</p>
      </div>
      <section aria-labelledby="favorites" className="flex flex-col gap-4">
        <h2 id="favorites" className="text-xl font-semibold">{t.favorites}</h2>
        {!favorites.length ? (
          <p className="text-muted-foreground">{t.emptyFavorites}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {favorites.map((f) => (
              <AnimeCard key={f.id} title={f.title} poster={f.poster} href={`${ROUTES.ANIME_DETAILS}/${f.id}`} className="w-full" />
            ))}
          </div>
        )}
      </section>
      <ContinueWatching loading={isLoading} />
      <section aria-labelledby="saved" className="flex flex-col gap-4">
        <h2 id="saved" className="text-xl font-semibold">{t.savedTitles}</h2>
        {!bookmarks?.length ? (
          <p className="text-muted-foreground">{t.emptySaved}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {bookmarks.map((b) => (
              <AnimeCard key={b.id} title={b.animeTitle} poster={b.thumbnail} subTitle={b.status.replace(/_/g, " ")}
                href={`${ROUTES.ANIME_DETAILS}/${b.animeId}`} className="w-full" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
