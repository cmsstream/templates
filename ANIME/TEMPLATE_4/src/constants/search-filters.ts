import type { Words } from "@/kit/text";

/** The option values go to the API unchanged; the labels come from the texts of the chosen version. */
type FilterOption = { value: string; labelKey: keyof Words };

export const types: FilterOption[] = [
  { value: "all", labelKey: "typeAll" },
  { value: "movie", labelKey: "typeMovie" },
  { value: "tv", labelKey: "typeTv" },
  { value: "ova", labelKey: "typeOva" },
  { value: "special", labelKey: "typeSpecial" },
  { value: "music", labelKey: "typeMusic" },
];

export const statuses: FilterOption[] = [
  { value: "finished-airing", labelKey: "statusFinished" },
  { value: "currently-airing", labelKey: "statusAiring" },
  { value: "not-yet-aired", labelKey: "statusNotYet" },
];

export const ratings = [
  { value: "g", label: "G" },
  { value: "pg", label: "Pg" },
  { value: "pg-13", label: "Pg 13" },
  { value: "r", label: "R" },
  { value: "r+", label: "R+" },
  { value: "rx", label: "Rx" },
];

export const seasons: FilterOption[] = [
  { value: "winter", labelKey: "seasonWinter" },
  { value: "spring", labelKey: "seasonSpring" },
  { value: "summer", labelKey: "seasonSummer" },
  { value: "fall", labelKey: "seasonFall" },
];

export const languages: FilterOption[] = [
  { value: "sub", labelKey: "langSub" },
  { value: "dub", labelKey: "langDub" },
  { value: "sub-&-dub", labelKey: "langSubDub" },
];

export const sort: FilterOption[] = [
  { value: "default", labelKey: "sortDefault" },
  { value: "recently-added", labelKey: "sortRecentlyAdded" },
  { value: "recently-updated", labelKey: "sortRecentlyUpdated" },
  { value: "score", labelKey: "sortScore" },
  { value: "name-a-z", labelKey: "sortNameAZ" },
  { value: "released-date", labelKey: "sortReleasedDate" },
  { value: "most-watched", labelKey: "sortMostWatched" },
];

export const genres: FilterOption[] = [
  { value: "action", labelKey: "genreAction" },
  { value: "adventure", labelKey: "genreAdventure" },
  { value: "cars", labelKey: "genreCars" },
  { value: "comedy", labelKey: "genreComedy" },
  { value: "dementia", labelKey: "genreDementia" },
  { value: "demons", labelKey: "genreDemons" },
  { value: "drama", labelKey: "genreDrama" },
  { value: "ecchi", labelKey: "genreEcchi" },
  { value: "fantasy", labelKey: "genreFantasy" },
  { value: "game", labelKey: "genreGame" },
  { value: "harem", labelKey: "genreHarem" },
  { value: "historical", labelKey: "genreHistorical" },
  { value: "horror", labelKey: "genreHorror" },
  { value: "isekai", labelKey: "genreIsekai" },
  { value: "josei", labelKey: "genreJosei" },
  { value: "kids", labelKey: "genreKids" },
  { value: "magic", labelKey: "genreMagic" },
  { value: "martial-arts", labelKey: "genreMartialArts" },
  { value: "mecha", labelKey: "genreMecha" },
  { value: "military", labelKey: "genreMilitary" },
  { value: "music", labelKey: "genreMusic" },
  { value: "mystery", labelKey: "genreMystery" },
  { value: "parody", labelKey: "genreParody" },
  { value: "police", labelKey: "genrePolice" },
  { value: "psychological", labelKey: "genrePsychological" },
  { value: "romance", labelKey: "genreRomance" },
  { value: "samurai", labelKey: "genreSamurai" },
  { value: "school", labelKey: "genreSchool" },
  { value: "sci-fi", labelKey: "genreSciFi" },
  { value: "seinen", labelKey: "genreSeinen" },
  { value: "shoujo", labelKey: "genreShoujo" },
  { value: "shoujo ai", labelKey: "genreShoujoAi" },
  { value: "shounen", labelKey: "genreShounen" },
  { value: "shounen ai", labelKey: "genreShounenAi" },
  { value: "slice-of-life", labelKey: "genreSliceOfLife" },
  { value: "space", labelKey: "genreSpace" },
  { value: "sports", labelKey: "genreSports" },
  { value: "super-power", labelKey: "genreSuperPower" },
  { value: "supernatural", labelKey: "genreSupernatural" },
  { value: "thriller", labelKey: "genreThriller" },
  { value: "vampire", labelKey: "genreVampire" },
];
