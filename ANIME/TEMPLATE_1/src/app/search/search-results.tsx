"use client";

import { useSite } from "@/components/site-context";

import React from "react";
import { ROUTES } from "@/constants/routes";
import AnimeCard from "@/components/anime-card";

import BlurFade from "@/components/ui/blur-fade";
import { useRouter, useSearchParams } from "next/navigation";
import { useGetSearchAnimeResults } from "@/query/get-search-results";
import Pagination from "@/components/common/pagination";
import { useAnimeSearchParams } from "@/hooks/use-anime-search-params";
import Select from "@/components/common/select";
import {
  statuses,
  types,
  ratings,
  seasons,
  languages,
  sort,
  genres,
} from "@/constants/search-filters";
import { SearchAnimeParams } from "@/types/anime";
import Button from "@/components/common/custom-button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import type { Words } from "@/lib/text";

const localize = (options: { value: string; labelKey: keyof Words }[], t: Words) =>
  options.map((option) => ({ value: option.value, label: t[option.labelKey] }));

const SearchResults = () => {
  const { t } = useSite();
  const params = useAnimeSearchParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const displayPhrase = params.q.replace(/^"+|"+$/g, "").trim();

  const { data: searchResults, isLoading } = useGetSearchAnimeResults(params);

  const [filters, setFilters] = React.useState<SearchAnimeParams>({
    q: params.q,
    page: params.page,
    type: params.type || "",
    status: params.status || "",
    rated: params.rated || "",
    season: params.season || "",
    language: params.language || "",
    sort: params.sort || "",
    genres: params.genres || "",
  });

  React.useEffect(() => {
    setFilters({
      q: params.q,
      page: params.page,
      type: params.type || "",
      status: params.status || "",
      rated: params.rated || "",
      season: params.season || "",
      language: params.language || "",
      sort: params.sort || "",
      genres: params.genres || "",
    });
  }, [params]);

  const handleNextPage = () => {
    if (searchResults?.hasNextPage) {
      handlePageChange((params.page || 1) + 1);
    }
  };

  const handlePreviousPage = () => {
    if ((params.page || 1) > 1) {
      handlePageChange((params.page || 1) - 1);
    }
  };

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber < 1) return;
    const _params = new URLSearchParams(searchParams.toString());
    _params.set("page", pageNumber.toString());
    router.push(`/search?${_params.toString()}`);
  };

  const onChange = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    const nextParams = new URLSearchParams();
    const merged = { ...filters, q: params.q };

    Object.entries(merged).forEach(([key, value]) => {
      if (typeof value === "string" && value.trim() !== "") {
        nextParams.set(key, value);
      } else if (typeof value === "number" && !isNaN(value)) {
        nextParams.set(key, value.toString());
      }
    });

    nextParams.delete("page");

    router.push(`/search?${nextParams.toString()}`);
  };

  const resetFilters = () => {
    setFilters({
      q: params.q,
      page: 1,
      type: "",
      status: "",
      rated: "",
      season: "",
      language: "",
      sort: "",
      genres: "",
    });
    router.push(params.q ? `/search?q=${encodeURIComponent(params.q)}` : '/search?q=""');
  };

  return (
    <div className="flex flex-col gap-10 mt-28 lg:mt-36 pb-20 min-h-[75vh]">
      <div className="bg-secondary/50 backdrop-blur-md border border-border rounded-lg p-5 flex flex-col gap-5">
        <p className="text-lg font-semibold">{t.filters}</p>
        <div className="flex flex-wrap gap-3">
          <Select
            options={localize(types, t)}
            placeholder={t.kind}
            value={filters.type}
            onChange={(val) => onChange("type", val)}
          />
          <Select
            options={localize(statuses, t)}
            placeholder={t.status}
            value={filters.status}
            onChange={(val) => onChange("status", val)}
          />
          <Select
            options={ratings}
            placeholder={t.rated}
            value={filters.rated}
            onChange={(val) => onChange("rated", val)}
          />
          <Select
            options={localize(seasons, t)}
            placeholder={t.season}
            value={filters.season}
            onChange={(val) => onChange("season", val)}
          />
          <Select
            options={localize(languages, t)}
            placeholder={t.filterLanguage}
            value={filters.language}
            onChange={(val) => onChange("language", val)}
          />
          <Select
            options={localize(sort, t)}
            placeholder={t.sort}
            value={filters.sort}
            onChange={(val) => onChange("sort", val)}
          />
        </div>
        <div>
          <p className="text-lg font-semibold mt-4">{t.genres}</p>
          <ToggleGroup
            type="multiple"
            className="flex flex-wrap justify-start gap-2 mt-4"
            value={filters.genres?.split(",") || []}
            onValueChange={(value) => {
              onChange("genres", value.filter(Boolean).join(","));
            }}
          >
            {genres.map((genre) => (
              <ToggleGroupItem
                value={genre.value}
                key={genre.value}
                size="sm"
                className={cn(
                  "border border-border hover:border-[var(--brand)] hover:text-[var(--brand)] hover:bg-transparent",
                  "data-[state=on]:border-[var(--brand)] data-[state=on]:text-[var(--brand-ink)] data-[state=on]:bg-[var(--brand)]",
                  filters.genres?.split(",").includes(genre.value)
                    ? "bg-[var(--brand)] text-[var(--brand-ink)]"
                    : "text-muted-foreground",
                )}
              >
                {t[genre.labelKey]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="flex items-center gap-2 mt-4">
          <Button
            size="sm"
            className="w-[6.25rem] hover:bg-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]"
            onClick={applyFilters}
          >
            {t.filter}
          </Button>
          <Button
            size="sm"
            className="w-[6.25rem]"
            onClick={resetFilters}
            variant="link"
          >
            {t.reset}
          </Button>
        </div>
      </div>
      <div className="text-2xl font-semibold">
        {displayPhrase === "" ? (
          t.filterResults
        ) : (
          <>
            {t.searchResultsFor}{" "}
            <span className="font-[800]">&quot;{params.q}&quot;</span>
          </>
        )}
      </div>
      {isLoading && (
        <div className="grid lg:grid-cols-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-7 w-full gap-5 content-center">
          {[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1].map((_, idx) => {
            return (
              <div
                key={idx}
                className="rounded-xl h-[15.625rem] min-w-[10.625rem] max-w-[12.625rem] md:h-[18.75rem] md:max-w-[12.5rem] animate-pulse bg-secondary"
              ></div>
            );
          })}
        </div>
      )}
      <div className="grid lg:grid-cols-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-7 w-full gap-5 content-center">
        {searchResults?.animes.map((anime, idx) => (
          <BlurFade key={idx} delay={idx * 0.05} inView>
            <AnimeCard
              title={anime.name}
              format={anime.type}
              poster={anime.poster}
              href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
              className="self-center justify-self-center"
              showGenre={false}
            />
          </BlurFade>
        ))}
      </div>
      {searchResults && searchResults.totalPages && (
        <Pagination
          totalPages={searchResults?.totalPages}
          currentPage={params.page}
          handleNextPage={handleNextPage}
          handlePageChange={handlePageChange}
          handlePreviousPage={handlePreviousPage}
        />
      )}
    </div>
  );
};

export default SearchResults;
