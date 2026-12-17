"use client";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, ThumbsUp } from "lucide-react";
import { api } from "@/lib/api";
import type { AniListReview } from "@/lib/anilist";
import { useSite } from "@/components/site-context";

/** Reviews of AniList users. No reviews: the section does not show. */
export default function AnimeReviews({ animeId }: { animeId: string }) {
  const { t, language } = useSite();
  const { data } = useQuery({
    queryKey: ["anilist-reviews", animeId],
    queryFn: async () => (await api.get<{ reviews: AniListReview[] }>(`/reviews/${animeId}`)).data.reviews,
    enabled: !!animeId,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
  if (!data?.length) return null;
  return (
    <section aria-labelledby="reviews" className="flex flex-col gap-4 mt-6">
      <h3 id="reviews" className="text-xl font-semibold">{t.reviews}</h3>
      <ul className="grid gap-4 md:grid-cols-2">
        {data.map((review) => (
          <li key={review.id} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              {review.user?.avatar?.medium && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={review.user.avatar.medium} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-semibold truncate">{review.user?.name ?? "AniList"}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(review.createdAt * 1000).toLocaleDateString(language)}
                </p>
              </div>
              <span className="ms-auto shrink-0 rounded-md bg-[var(--brand)] px-2 py-1 text-sm font-bold text-[var(--brand-ink)]">
                {review.score}/100
              </span>
            </div>
            <p className="text-sm leading-6 [overflow-wrap:anywhere]" dir="auto">{review.summary}</p>
            <div className="mt-auto flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden /> {review.rating}/{review.ratingAmount}
              </span>
              <a href={review.siteUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1 underline hover:text-foreground">
                {t.readOnAniList} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
