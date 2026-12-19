// The words of this template that kit/text.ts does not have, in the 15 languages. A missing key is a TypeScript error.
export const LANGUAGES = ["en", "fr", "ar", "de", "nl", "sv", "da", "nb", "fi", "es", "pt", "it", "ru", "pl", "tr"] as const;
export type Language = (typeof LANGUAGES)[number];

const en = {
  browse: "Browse", tags: "Tags", random: "Random", collapse: "Fold the menu", expand: "Unfold the menu", mainMenu: "Main menu",
  skipToContent: "Skip to content", openSearch: "Search", searchTitles: "Search titles", recentSearches: "Recent searches",
  clearRecent: "Clear", suggestions: "Suggestions", seeAll: "See all", open: "Open", back: "Back",
  rowTrending: "Trending now", rowNewest: "Newest", rowPopular: "Most popular", rowTop: "Top rated", rowUpdated: "Recently updated",
  episodesCount: "{n} episodes", minutesShort: "{n} min", pageN: "Page {n}",
  includeTags: "Tags to include", excludeTags: "Tags to exclude", genresPanel: "Genres", searchInTags: "Search in tags",
  chosenCount: "{n} chosen", apply: "Apply", openFilters: "Tags and genres", noTagMatch: "No tag matches.", included: "Included",
  excluded: "Excluded", removeChip: "Remove {name}", tapToCycle: "Tap once to include, twice to exclude.", otherFilters: "Type, status and year",
  yearFrom: "From year", yearTo: "To year", minScore: "Minimum score", any: "Any", sortBy: "Sort by",
  tagGroups: "Tag groups", tagsInGroup: "{n} tags", moreTags: "More tags", lessTags: "Fewer tags", tagsIntro: "Pick a group, then a tag to see its titles.",
  relatedSeries: "From the same series", moreLikeThis: "More like this", episodeStrip: "Episodes", nowSelected: "Selected",
  alsoKnownAs: "Also known as", wideMode: "Wide player", normalMode: "Normal player", players: "Player", sourcePick: "Source",
  usersOf: "{n} users", clearHistory: "Clear history", remove: "Remove", emptyResultsHint: "Try fewer tags or another sort.",
  firstEpisode: "First episode", noEpisodesYet: "No episode list for this title.", studio: "Studio", length: "Length",
  sorts: {
    trending: "Trending", popular: "Popular", score: "Top rated", newest: "Newest", oldest: "Oldest", updated: "Recently updated",
    favorites: "Most liked", az: "A to Z", za: "Z to A",
  } as Record<string, string>,
  kinds: {
    TV: "TV series", TV_SHORT: "Short series", MOVIE: "Movie", OVA: "OVA", ONA: "Web series", SPECIAL: "Special",
  } as Record<string, string>,
  statuses: {
    RELEASING: "Releasing", FINISHED: "Finished", NOT_YET_RELEASED: "Not yet released", HIATUS: "On hiatus", CANCELLED: "Cancelled",
  } as Record<string, string>,
  relations: {
    SEQUEL: "Sequel", PREQUEL: "Prequel", SIDE_STORY: "Side story", PARENT: "Main story", SUMMARY: "Summary",
    ALTERNATIVE: "Alternative", SPIN_OFF: "Spin-off", ADAPTATION: "Adaptation", OTHER: "Related", CHARACTER: "Same characters",
  } as Record<string, string>,
};
export type MyWords = typeof en;

const fr: MyWords = {
  browse: "Explorer", tags: "Tags", random: "Au hasard", collapse: "Réduire le menu", expand: "Déplier le menu", mainMenu: "Menu principal",
  skipToContent: "Aller au contenu", openSearch: "Recherche", searchTitles: "Rechercher des titres", recentSearches: "Recherches récentes",
  clearRecent: "Effacer", suggestions: "Suggestions", seeAll: "Tout voir", open: "Ouvrir", back: "Retour",
  rowTrending: "Tendances", rowNewest: "Nouveautés", rowPopular: "Les plus populaires", rowTop: "Les mieux notés", rowUpdated: "Mis à jour récemment",
  episodesCount: "{n} épisodes", minutesShort: "{n} min", pageN: "Page {n}",
  includeTags: "Tags à inclure", excludeTags: "Tags à exclure", genresPanel: "Genres", searchInTags: "Chercher dans les tags",
  chosenCount: "{n} choisis", apply: "Appliquer", openFilters: "Tags et genres", noTagMatch: "Aucun tag ne correspond.", included: "Inclus",
  excluded: "Exclus", removeChip: "Retirer {name}", tapToCycle: "Un appui pour inclure, deux pour exclure.", otherFilters: "Type, statut et année",
  yearFrom: "De l'année", yearTo: "Jusqu'à l'année", minScore: "Note minimale", any: "Tous", sortBy: "Trier par",
  tagGroups: "Groupes de tags", tagsInGroup: "{n} tags", moreTags: "Plus de tags", lessTags: "Moins de tags", tagsIntro: "Choisissez un groupe, puis un tag pour voir ses titres.",
  relatedSeries: "De la même série", moreLikeThis: "Dans le même esprit", episodeStrip: "Épisodes", nowSelected: "Sélectionné",
  alsoKnownAs: "Aussi connu sous", wideMode: "Lecteur large", normalMode: "Lecteur normal", players: "Lecteur", sourcePick: "Source",
  usersOf: "{n} utilisateurs", clearHistory: "Effacer l'historique", remove: "Retirer", emptyResultsHint: "Essayez moins de tags ou un autre tri.",
  firstEpisode: "Premier épisode", noEpisodesYet: "Pas de liste d'épisodes pour ce titre.", studio: "Studio", length: "Durée",
  sorts: {
    trending: "Tendance", popular: "Populaires", score: "Mieux notés", newest: "Plus récents", oldest: "Plus anciens", updated: "Mis à jour récemment",
    favorites: "Plus aimés", az: "A à Z", za: "Z à A",
  },
  kinds: { TV: "Série TV", TV_SHORT: "Série courte", MOVIE: "Film", OVA: "OVA", ONA: "Série web", SPECIAL: "Spécial" },
  statuses: { RELEASING: "En cours", FINISHED: "Terminé", NOT_YET_RELEASED: "Pas encore sorti", HIATUS: "En pause", CANCELLED: "Annulé" },
  relations: {
    SEQUEL: "Suite", PREQUEL: "Préquelle", SIDE_STORY: "Histoire parallèle", PARENT: "Histoire principale", SUMMARY: "Résumé",
    ALTERNATIVE: "Alternative", SPIN_OFF: "Dérivé", ADAPTATION: "Adaptation", OTHER: "Lié", CHARACTER: "Mêmes personnages",
  },
};

const ar: MyWords = {
  browse: "استكشاف", tags: "الوسوم", random: "عشوائي", collapse: "طيّ القائمة", expand: "فتح القائمة", mainMenu: "القائمة الرئيسية",
  skipToContent: "انتقل إلى المحتوى", openSearch: "بحث", searchTitles: "ابحث عن عناوين", recentSearches: "عمليات البحث الأخيرة",
  clearRecent: "مسح", suggestions: "اقتراحات", seeAll: "عرض الكل", open: "فتح", back: "رجوع",
  rowTrending: "الأكثر رواجًا", rowNewest: "الأحدث", rowPopular: "الأكثر شعبية", rowTop: "الأعلى تقييمًا", rowUpdated: "تحديثات حديثة",
  episodesCount: "{n} حلقة", minutesShort: "{n} د", pageN: "الصفحة {n}",
  includeTags: "وسوم للتضمين", excludeTags: "وسوم للاستبعاد", genresPanel: "التصنيفات", searchInTags: "ابحث في الوسوم",
  chosenCount: "تم اختيار {n}", apply: "تطبيق", openFilters: "الوسوم والتصنيفات", noTagMatch: "لا يوجد وسم مطابق.", included: "مضمَّن",
  excluded: "مستبعَد", removeChip: "إزالة {name}", tapToCycle: "اضغط مرة للتضمين ومرتين للاستبعاد.", otherFilters: "النوع والحالة والسنة",
  yearFrom: "من سنة", yearTo: "إلى سنة", minScore: "الحد الأدنى للتقييم", any: "الكل", sortBy: "ترتيب حسب",
  tagGroups: "مجموعات الوسوم", tagsInGroup: "{n} وسم", moreTags: "المزيد من الوسوم", lessTags: "وسوم أقل", tagsIntro: "اختر مجموعة ثم وسمًا لعرض عناوينه.",
  relatedSeries: "من السلسلة نفسها", moreLikeThis: "مشابه لهذا", episodeStrip: "الحلقات", nowSelected: "محدد",
  alsoKnownAs: "يُعرف أيضًا باسم", wideMode: "مشغّل عريض", normalMode: "مشغّل عادي", players: "المشغّل", sourcePick: "المصدر",
  usersOf: "{n} مستخدم", clearHistory: "مسح السجل", remove: "إزالة", emptyResultsHint: "جرّب وسومًا أقل أو ترتيبًا آخر.",
  firstEpisode: "الحلقة الأولى", noEpisodesYet: "لا توجد قائمة حلقات لهذا العنوان.", studio: "الاستوديو", length: "المدة",
  sorts: {
    trending: "رائج", popular: "شائع", score: "الأعلى تقييمًا", newest: "الأحدث", oldest: "الأقدم", updated: "محدّث مؤخرًا",
    favorites: "الأكثر إعجابًا", az: "من أ إلى ي", za: "من ي إلى أ",
  },
  kinds: { TV: "مسلسل تلفزيوني", TV_SHORT: "مسلسل قصير", MOVIE: "فيلم", OVA: "OVA", ONA: "سلسلة ويب", SPECIAL: "حلقة خاصة" },
  statuses: { RELEASING: "يُعرض حاليًا", FINISHED: "مكتمل", NOT_YET_RELEASED: "لم يصدر بعد", HIATUS: "متوقف مؤقتًا", CANCELLED: "ملغى" },
  relations: {
    SEQUEL: "تكملة", PREQUEL: "جزء سابق", SIDE_STORY: "قصة جانبية", PARENT: "القصة الرئيسية", SUMMARY: "ملخص",
    ALTERNATIVE: "نسخة بديلة", SPIN_OFF: "عمل مشتق", ADAPTATION: "اقتباس", OTHER: "ذو صلة", CHARACTER: "الشخصيات نفسها",
  },
};

const de: MyWords = {
  browse: "Stöbern", tags: "Tags", random: "Zufall", collapse: "Menü einklappen", expand: "Menü ausklappen", mainMenu: "Hauptmenü",
  skipToContent: "Zum Inhalt springen", openSearch: "Suche", searchTitles: "Titel suchen", recentSearches: "Letzte Suchen",
  clearRecent: "Löschen", suggestions: "Vorschläge", seeAll: "Alle ansehen", open: "Öffnen", back: "Zurück",
  rowTrending: "Gerade im Trend", rowNewest: "Neueste", rowPopular: "Am beliebtesten", rowTop: "Bestbewertet", rowUpdated: "Kürzlich aktualisiert",
  episodesCount: "{n} Folgen", minutesShort: "{n} Min.", pageN: "Seite {n}",
  includeTags: "Tags einschließen", excludeTags: "Tags ausschließen", genresPanel: "Genres", searchInTags: "In Tags suchen",
  chosenCount: "{n} gewählt", apply: "Anwenden", openFilters: "Tags und Genres", noTagMatch: "Kein Tag passt.", included: "Eingeschlossen",
  excluded: "Ausgeschlossen", removeChip: "{name} entfernen", tapToCycle: "Einmal tippen zum Einschließen, zweimal zum Ausschließen.", otherFilters: "Typ, Status und Jahr",
  yearFrom: "Ab Jahr", yearTo: "Bis Jahr", minScore: "Mindestwertung", any: "Alle", sortBy: "Sortieren nach",
  tagGroups: "Tag-Gruppen", tagsInGroup: "{n} Tags", moreTags: "Mehr Tags", lessTags: "Weniger Tags", tagsIntro: "Wähle eine Gruppe und dann einen Tag, um die Titel zu sehen.",
  relatedSeries: "Aus derselben Reihe", moreLikeThis: "Ähnliche Titel", episodeStrip: "Folgen", nowSelected: "Ausgewählt",
  alsoKnownAs: "Auch bekannt als", wideMode: "Breiter Player", normalMode: "Normaler Player", players: "Player", sourcePick: "Quelle",
  usersOf: "{n} Nutzer", clearHistory: "Verlauf löschen", remove: "Entfernen", emptyResultsHint: "Versuche weniger Tags oder eine andere Sortierung.",
  firstEpisode: "Erste Folge", noEpisodesYet: "Keine Folgenliste für diesen Titel.", studio: "Studio", length: "Länge",
  sorts: {
    trending: "Trend", popular: "Beliebt", score: "Bestbewertet", newest: "Neueste", oldest: "Älteste", updated: "Kürzlich aktualisiert",
    favorites: "Meistgemocht", az: "A bis Z", za: "Z bis A",
  },
  kinds: { TV: "TV-Serie", TV_SHORT: "Kurzserie", MOVIE: "Film", OVA: "OVA", ONA: "Webserie", SPECIAL: "Special" },
  statuses: { RELEASING: "Läuft", FINISHED: "Abgeschlossen", NOT_YET_RELEASED: "Noch nicht erschienen", HIATUS: "Pausiert", CANCELLED: "Abgebrochen" },
  relations: {
    SEQUEL: "Fortsetzung", PREQUEL: "Vorgeschichte", SIDE_STORY: "Nebengeschichte", PARENT: "Hauptgeschichte", SUMMARY: "Zusammenfassung",
    ALTERNATIVE: "Alternative", SPIN_OFF: "Spin-off", ADAPTATION: "Adaption", OTHER: "Verwandt", CHARACTER: "Gleiche Figuren",
  },
};

const nl: MyWords = {
  browse: "Bladeren", tags: "Tags", random: "Willekeurig", collapse: "Menu inklappen", expand: "Menu uitklappen", mainMenu: "Hoofdmenu",
  skipToContent: "Naar de inhoud", openSearch: "Zoeken", searchTitles: "Titels zoeken", recentSearches: "Recente zoekopdrachten",
  clearRecent: "Wissen", suggestions: "Suggesties", seeAll: "Alles bekijken", open: "Openen", back: "Terug",
  rowTrending: "Nu populair", rowNewest: "Nieuwste", rowPopular: "Meest populair", rowTop: "Hoogst gewaardeerd", rowUpdated: "Onlangs bijgewerkt",
  episodesCount: "{n} afleveringen", minutesShort: "{n} min", pageN: "Pagina {n}",
  includeTags: "Tags opnemen", excludeTags: "Tags uitsluiten", genresPanel: "Genres", searchInTags: "Zoeken in tags",
  chosenCount: "{n} gekozen", apply: "Toepassen", openFilters: "Tags en genres", noTagMatch: "Geen tag gevonden.", included: "Opgenomen",
  excluded: "Uitgesloten", removeChip: "{name} verwijderen", tapToCycle: "Tik één keer om op te nemen, twee keer om uit te sluiten.", otherFilters: "Type, status en jaar",
  yearFrom: "Vanaf jaar", yearTo: "Tot jaar", minScore: "Minimale score", any: "Alle", sortBy: "Sorteren op",
  tagGroups: "Taggroepen", tagsInGroup: "{n} tags", moreTags: "Meer tags", lessTags: "Minder tags", tagsIntro: "Kies een groep en dan een tag om de titels te zien.",
  relatedSeries: "Uit dezelfde reeks", moreLikeThis: "Meer zoals dit", episodeStrip: "Afleveringen", nowSelected: "Geselecteerd",
  alsoKnownAs: "Ook bekend als", wideMode: "Brede speler", normalMode: "Normale speler", players: "Speler", sourcePick: "Bron",
  usersOf: "{n} gebruikers", clearHistory: "Geschiedenis wissen", remove: "Verwijderen", emptyResultsHint: "Probeer minder tags of een andere sortering.",
  firstEpisode: "Eerste aflevering", noEpisodesYet: "Geen afleveringenlijst voor deze titel.", studio: "Studio", length: "Duur",
  sorts: {
    trending: "Trending", popular: "Populair", score: "Hoogst gewaardeerd", newest: "Nieuwste", oldest: "Oudste", updated: "Onlangs bijgewerkt",
    favorites: "Meest geliefd", az: "A tot Z", za: "Z tot A",
  },
  kinds: { TV: "Tv-serie", TV_SHORT: "Korte serie", MOVIE: "Film", OVA: "OVA", ONA: "Webserie", SPECIAL: "Special" },
  statuses: { RELEASING: "Loopt nog", FINISHED: "Afgerond", NOT_YET_RELEASED: "Nog niet uitgebracht", HIATUS: "Gepauzeerd", CANCELLED: "Geannuleerd" },
  relations: {
    SEQUEL: "Vervolg", PREQUEL: "Voorgeschiedenis", SIDE_STORY: "Zijverhaal", PARENT: "Hoofdverhaal", SUMMARY: "Samenvatting",
    ALTERNATIVE: "Alternatief", SPIN_OFF: "Spin-off", ADAPTATION: "Bewerking", OTHER: "Gerelateerd", CHARACTER: "Zelfde personages",
  },
};

const sv: MyWords = {
  browse: "Bläddra", tags: "Taggar", random: "Slumpa", collapse: "Fäll ihop menyn", expand: "Fäll ut menyn", mainMenu: "Huvudmeny",
  skipToContent: "Hoppa till innehållet", openSearch: "Sök", searchTitles: "Sök titlar", recentSearches: "Senaste sökningar",
  clearRecent: "Rensa", suggestions: "Förslag", seeAll: "Visa alla", open: "Öppna", back: "Tillbaka",
  rowTrending: "Populärt just nu", rowNewest: "Nyast", rowPopular: "Mest populära", rowTop: "Högst betyg", rowUpdated: "Nyligen uppdaterade",
  episodesCount: "{n} avsnitt", minutesShort: "{n} min", pageN: "Sida {n}",
  includeTags: "Taggar att ta med", excludeTags: "Taggar att utesluta", genresPanel: "Genrer", searchInTags: "Sök bland taggar",
  chosenCount: "{n} valda", apply: "Använd", openFilters: "Taggar och genrer", noTagMatch: "Ingen tagg matchar.", included: "Med",
  excluded: "Utesluten", removeChip: "Ta bort {name}", tapToCycle: "Tryck en gång för att ta med, två för att utesluta.", otherFilters: "Typ, status och år",
  yearFrom: "Från år", yearTo: "Till år", minScore: "Lägsta betyg", any: "Alla", sortBy: "Sortera efter",
  tagGroups: "Taggrupper", tagsInGroup: "{n} taggar", moreTags: "Fler taggar", lessTags: "Färre taggar", tagsIntro: "Välj en grupp och sedan en tagg för att se titlarna.",
  relatedSeries: "Från samma serie", moreLikeThis: "Fler som den här", episodeStrip: "Avsnitt", nowSelected: "Vald",
  alsoKnownAs: "Även känd som", wideMode: "Bred spelare", normalMode: "Normal spelare", players: "Spelare", sourcePick: "Källa",
  usersOf: "{n} användare", clearHistory: "Rensa historiken", remove: "Ta bort", emptyResultsHint: "Prova färre taggar eller en annan sortering.",
  firstEpisode: "Första avsnittet", noEpisodesYet: "Ingen avsnittslista för den här titeln.", studio: "Studio", length: "Längd",
  sorts: {
    trending: "Trendande", popular: "Populära", score: "Högst betyg", newest: "Nyast", oldest: "Äldst", updated: "Nyligen uppdaterade",
    favorites: "Mest omtyckta", az: "A till Ö", za: "Ö till A",
  },
  kinds: { TV: "TV-serie", TV_SHORT: "Kortserie", MOVIE: "Film", OVA: "OVA", ONA: "Webbserie", SPECIAL: "Special" },
  statuses: { RELEASING: "Pågår", FINISHED: "Avslutad", NOT_YET_RELEASED: "Inte släppt än", HIATUS: "Pausad", CANCELLED: "Inställd" },
  relations: {
    SEQUEL: "Uppföljare", PREQUEL: "Förhistoria", SIDE_STORY: "Sidohistoria", PARENT: "Huvudhistoria", SUMMARY: "Sammanfattning",
    ALTERNATIVE: "Alternativ", SPIN_OFF: "Spinoff", ADAPTATION: "Bearbetning", OTHER: "Relaterad", CHARACTER: "Samma karaktärer",
  },
};

const da: MyWords = {
  browse: "Udforsk", tags: "Tags", random: "Tilfældig", collapse: "Skjul menuen", expand: "Vis menuen", mainMenu: "Hovedmenu",
  skipToContent: "Gå til indhold", openSearch: "Søg", searchTitles: "Søg efter titler", recentSearches: "Seneste søgninger",
  clearRecent: "Ryd", suggestions: "Forslag", seeAll: "Se alle", open: "Åbn", back: "Tilbage",
  rowTrending: "Populært lige nu", rowNewest: "Nyeste", rowPopular: "Mest populære", rowTop: "Bedst bedømt", rowUpdated: "Nyligt opdateret",
  episodesCount: "{n} afsnit", minutesShort: "{n} min.", pageN: "Side {n}",
  includeTags: "Tags der skal med", excludeTags: "Tags der skal udelades", genresPanel: "Genrer", searchInTags: "Søg i tags",
  chosenCount: "{n} valgt", apply: "Anvend", openFilters: "Tags og genrer", noTagMatch: "Intet tag passer.", included: "Med",
  excluded: "Udeladt", removeChip: "Fjern {name}", tapToCycle: "Tryk én gang for at tage med, to gange for at udelade.", otherFilters: "Type, status og år",
  yearFrom: "Fra år", yearTo: "Til år", minScore: "Mindste score", any: "Alle", sortBy: "Sortér efter",
  tagGroups: "Taggrupper", tagsInGroup: "{n} tags", moreTags: "Flere tags", lessTags: "Færre tags", tagsIntro: "Vælg en gruppe og derefter et tag for at se titlerne.",
  relatedSeries: "Fra samme serie", moreLikeThis: "Mere som dette", episodeStrip: "Afsnit", nowSelected: "Valgt",
  alsoKnownAs: "Også kendt som", wideMode: "Bred afspiller", normalMode: "Normal afspiller", players: "Afspiller", sourcePick: "Kilde",
  usersOf: "{n} brugere", clearHistory: "Ryd historik", remove: "Fjern", emptyResultsHint: "Prøv færre tags eller en anden sortering.",
  firstEpisode: "Første afsnit", noEpisodesYet: "Ingen afsnitsliste for denne titel.", studio: "Studie", length: "Længde",
  sorts: {
    trending: "Trender", popular: "Populære", score: "Bedst bedømt", newest: "Nyeste", oldest: "Ældste", updated: "Nyligt opdateret",
    favorites: "Mest elskede", az: "A til Å", za: "Å til A",
  },
  kinds: { TV: "Tv-serie", TV_SHORT: "Kortserie", MOVIE: "Film", OVA: "OVA", ONA: "Webserie", SPECIAL: "Special" },
  statuses: { RELEASING: "Kører", FINISHED: "Afsluttet", NOT_YET_RELEASED: "Ikke udkommet endnu", HIATUS: "På pause", CANCELLED: "Aflyst" },
  relations: {
    SEQUEL: "Efterfølger", PREQUEL: "Forhistorie", SIDE_STORY: "Sidehistorie", PARENT: "Hovedhistorie", SUMMARY: "Resumé",
    ALTERNATIVE: "Alternativ", SPIN_OFF: "Spinoff", ADAPTATION: "Bearbejdelse", OTHER: "Relateret", CHARACTER: "Samme figurer",
  },
};

const nb: MyWords = {
  browse: "Utforsk", tags: "Tagger", random: "Tilfeldig", collapse: "Skjul menyen", expand: "Vis menyen", mainMenu: "Hovedmeny",
  skipToContent: "Gå til innholdet", openSearch: "Søk", searchTitles: "Søk etter titler", recentSearches: "Siste søk",
  clearRecent: "Tøm", suggestions: "Forslag", seeAll: "Se alle", open: "Åpne", back: "Tilbake",
  rowTrending: "Populært nå", rowNewest: "Nyeste", rowPopular: "Mest populære", rowTop: "Best vurdert", rowUpdated: "Nylig oppdatert",
  episodesCount: "{n} episoder", minutesShort: "{n} min", pageN: "Side {n}",
  includeTags: "Tagger som skal være med", excludeTags: "Tagger som skal utelates", genresPanel: "Sjangere", searchInTags: "Søk i tagger",
  chosenCount: "{n} valgt", apply: "Bruk", openFilters: "Tagger og sjangere", noTagMatch: "Ingen tagger passer.", included: "Med",
  excluded: "Utelatt", removeChip: "Fjern {name}", tapToCycle: "Trykk én gang for å ta med, to ganger for å utelate.", otherFilters: "Type, status og år",
  yearFrom: "Fra år", yearTo: "Til år", minScore: "Laveste vurdering", any: "Alle", sortBy: "Sorter etter",
  tagGroups: "Taggrupper", tagsInGroup: "{n} tagger", moreTags: "Flere tagger", lessTags: "Færre tagger", tagsIntro: "Velg en gruppe og deretter en tagg for å se titlene.",
  relatedSeries: "Fra samme serie", moreLikeThis: "Mer som dette", episodeStrip: "Episoder", nowSelected: "Valgt",
  alsoKnownAs: "Også kjent som", wideMode: "Bred spiller", normalMode: "Normal spiller", players: "Spiller", sourcePick: "Kilde",
  usersOf: "{n} brukere", clearHistory: "Tøm historikken", remove: "Fjern", emptyResultsHint: "Prøv færre tagger eller en annen sortering.",
  firstEpisode: "Første episode", noEpisodesYet: "Ingen episodeliste for denne tittelen.", studio: "Studio", length: "Lengde",
  sorts: {
    trending: "Trender", popular: "Populære", score: "Best vurdert", newest: "Nyeste", oldest: "Eldste", updated: "Nylig oppdatert",
    favorites: "Mest likt", az: "A til Å", za: "Å til A",
  },
  kinds: { TV: "TV-serie", TV_SHORT: "Kortserie", MOVIE: "Film", OVA: "OVA", ONA: "Nettserie", SPECIAL: "Special" },
  statuses: { RELEASING: "Pågår", FINISHED: "Avsluttet", NOT_YET_RELEASED: "Ikke utgitt ennå", HIATUS: "På pause", CANCELLED: "Avlyst" },
  relations: {
    SEQUEL: "Oppfølger", PREQUEL: "Forhistorie", SIDE_STORY: "Sidehistorie", PARENT: "Hovedhistorie", SUMMARY: "Sammendrag",
    ALTERNATIVE: "Alternativ", SPIN_OFF: "Spinoff", ADAPTATION: "Tilpasning", OTHER: "Relatert", CHARACTER: "Samme figurer",
  },
};

const fi: MyWords = {
  browse: "Selaa", tags: "Tunnisteet", random: "Satunnainen", collapse: "Pienennä valikko", expand: "Laajenna valikko", mainMenu: "Päävalikko",
  skipToContent: "Siirry sisältöön", openSearch: "Haku", searchTitles: "Hae nimikkeitä", recentSearches: "Viimeisimmät haut",
  clearRecent: "Tyhjennä", suggestions: "Ehdotukset", seeAll: "Näytä kaikki", open: "Avaa", back: "Takaisin",
  rowTrending: "Nyt suosittua", rowNewest: "Uusimmat", rowPopular: "Suosituimmat", rowTop: "Parhaiten arvioidut", rowUpdated: "Äskettäin päivitetyt",
  episodesCount: "{n} jaksoa", minutesShort: "{n} min", pageN: "Sivu {n}",
  includeTags: "Mukaan otettavat tunnisteet", excludeTags: "Poissuljettavat tunnisteet", genresPanel: "Lajityypit", searchInTags: "Hae tunnisteista",
  chosenCount: "{n} valittu", apply: "Käytä", openFilters: "Tunnisteet ja lajityypit", noTagMatch: "Ei sopivaa tunnistetta.", included: "Mukana",
  excluded: "Poissuljettu", removeChip: "Poista {name}", tapToCycle: "Napauta kerran ottaaksesi mukaan, kahdesti sulkeaksesi pois.", otherFilters: "Tyyppi, tila ja vuosi",
  yearFrom: "Alkaen vuodesta", yearTo: "Vuoteen asti", minScore: "Pienin arvosana", any: "Kaikki", sortBy: "Järjestä",
  tagGroups: "Tunnisteryhmät", tagsInGroup: "{n} tunnistetta", moreTags: "Lisää tunnisteita", lessTags: "Vähemmän tunnisteita", tagsIntro: "Valitse ryhmä ja sitten tunniste nähdäksesi nimikkeet.",
  relatedSeries: "Samasta sarjasta", moreLikeThis: "Lisää samanlaisia", episodeStrip: "Jaksot", nowSelected: "Valittu",
  alsoKnownAs: "Tunnetaan myös nimellä", wideMode: "Leveä soitin", normalMode: "Normaali soitin", players: "Soitin", sourcePick: "Lähde",
  usersOf: "{n} käyttäjää", clearHistory: "Tyhjennä historia", remove: "Poista", emptyResultsHint: "Kokeile vähemmän tunnisteita tai toista järjestystä.",
  firstEpisode: "Ensimmäinen jakso", noEpisodesYet: "Tälle nimikkeelle ei ole jaksoluetteloa.", studio: "Studio", length: "Kesto",
  sorts: {
    trending: "Nousussa", popular: "Suositut", score: "Parhaiten arvioidut", newest: "Uusimmat", oldest: "Vanhimmat", updated: "Äskettäin päivitetyt",
    favorites: "Eniten tykätyt", az: "A–Ö", za: "Ö–A",
  },
  kinds: { TV: "TV-sarja", TV_SHORT: "Lyhytsarja", MOVIE: "Elokuva", OVA: "OVA", ONA: "Verkkosarja", SPECIAL: "Erikoisjakso" },
  statuses: { RELEASING: "Meneillään", FINISHED: "Päättynyt", NOT_YET_RELEASED: "Ei vielä julkaistu", HIATUS: "Tauolla", CANCELLED: "Peruttu" },
  relations: {
    SEQUEL: "Jatko-osa", PREQUEL: "Esiosa", SIDE_STORY: "Sivutarina", PARENT: "Pääjuoni", SUMMARY: "Tiivistelmä",
    ALTERNATIVE: "Vaihtoehto", SPIN_OFF: "Sivusarja", ADAPTATION: "Sovitus", OTHER: "Liittyvä", CHARACTER: "Samat hahmot",
  },
};

const es: MyWords = {
  browse: "Explorar", tags: "Etiquetas", random: "Al azar", collapse: "Contraer el menú", expand: "Expandir el menú", mainMenu: "Menú principal",
  skipToContent: "Ir al contenido", openSearch: "Buscar", searchTitles: "Buscar títulos", recentSearches: "Búsquedas recientes",
  clearRecent: "Borrar", suggestions: "Sugerencias", seeAll: "Ver todo", open: "Abrir", back: "Volver",
  rowTrending: "Tendencias", rowNewest: "Lo más nuevo", rowPopular: "Más populares", rowTop: "Mejor valorados", rowUpdated: "Actualizados recientemente",
  episodesCount: "{n} episodios", minutesShort: "{n} min", pageN: "Página {n}",
  includeTags: "Etiquetas a incluir", excludeTags: "Etiquetas a excluir", genresPanel: "Géneros", searchInTags: "Buscar en etiquetas",
  chosenCount: "{n} elegidas", apply: "Aplicar", openFilters: "Etiquetas y géneros", noTagMatch: "Ninguna etiqueta coincide.", included: "Incluida",
  excluded: "Excluida", removeChip: "Quitar {name}", tapToCycle: "Toca una vez para incluir y dos para excluir.", otherFilters: "Tipo, estado y año",
  yearFrom: "Desde el año", yearTo: "Hasta el año", minScore: "Nota mínima", any: "Todos", sortBy: "Ordenar por",
  tagGroups: "Grupos de etiquetas", tagsInGroup: "{n} etiquetas", moreTags: "Más etiquetas", lessTags: "Menos etiquetas", tagsIntro: "Elige un grupo y luego una etiqueta para ver sus títulos.",
  relatedSeries: "De la misma serie", moreLikeThis: "Más como este", episodeStrip: "Episodios", nowSelected: "Seleccionado",
  alsoKnownAs: "También conocido como", wideMode: "Reproductor ancho", normalMode: "Reproductor normal", players: "Reproductor", sourcePick: "Fuente",
  usersOf: "{n} usuarios", clearHistory: "Borrar el historial", remove: "Quitar", emptyResultsHint: "Prueba con menos etiquetas u otro orden.",
  firstEpisode: "Primer episodio", noEpisodesYet: "No hay lista de episodios para este título.", studio: "Estudio", length: "Duración",
  sorts: {
    trending: "Tendencia", popular: "Populares", score: "Mejor valorados", newest: "Más nuevos", oldest: "Más antiguos", updated: "Actualizados recientemente",
    favorites: "Más queridos", az: "A a Z", za: "Z a A",
  },
  kinds: { TV: "Serie de TV", TV_SHORT: "Serie corta", MOVIE: "Película", OVA: "OVA", ONA: "Serie web", SPECIAL: "Especial" },
  statuses: { RELEASING: "En emisión", FINISHED: "Finalizado", NOT_YET_RELEASED: "Aún no estrenado", HIATUS: "En pausa", CANCELLED: "Cancelado" },
  relations: {
    SEQUEL: "Secuela", PREQUEL: "Precuela", SIDE_STORY: "Historia paralela", PARENT: "Historia principal", SUMMARY: "Resumen",
    ALTERNATIVE: "Alternativa", SPIN_OFF: "Derivado", ADAPTATION: "Adaptación", OTHER: "Relacionado", CHARACTER: "Mismos personajes",
  },
};

const pt: MyWords = {
  browse: "Explorar", tags: "Tags", random: "Aleatório", collapse: "Recolher o menu", expand: "Expandir o menu", mainMenu: "Menu principal",
  skipToContent: "Ir para o conteúdo", openSearch: "Pesquisar", searchTitles: "Pesquisar títulos", recentSearches: "Pesquisas recentes",
  clearRecent: "Limpar", suggestions: "Sugestões", seeAll: "Ver tudo", open: "Abrir", back: "Voltar",
  rowTrending: "Em alta", rowNewest: "Mais recentes", rowPopular: "Mais populares", rowTop: "Mais bem avaliados", rowUpdated: "Atualizados recentemente",
  episodesCount: "{n} episódios", minutesShort: "{n} min", pageN: "Página {n}",
  includeTags: "Tags a incluir", excludeTags: "Tags a excluir", genresPanel: "Géneros", searchInTags: "Pesquisar nas tags",
  chosenCount: "{n} escolhidas", apply: "Aplicar", openFilters: "Tags e géneros", noTagMatch: "Nenhuma tag corresponde.", included: "Incluída",
  excluded: "Excluída", removeChip: "Remover {name}", tapToCycle: "Toque uma vez para incluir e duas para excluir.", otherFilters: "Tipo, estado e ano",
  yearFrom: "Do ano", yearTo: "Até ao ano", minScore: "Nota mínima", any: "Todos", sortBy: "Ordenar por",
  tagGroups: "Grupos de tags", tagsInGroup: "{n} tags", moreTags: "Mais tags", lessTags: "Menos tags", tagsIntro: "Escolha um grupo e depois uma tag para ver os títulos.",
  relatedSeries: "Da mesma série", moreLikeThis: "Mais como este", episodeStrip: "Episódios", nowSelected: "Selecionado",
  alsoKnownAs: "Também conhecido como", wideMode: "Leitor largo", normalMode: "Leitor normal", players: "Leitor", sourcePick: "Fonte",
  usersOf: "{n} utilizadores", clearHistory: "Limpar o histórico", remove: "Remover", emptyResultsHint: "Tente menos tags ou outra ordem.",
  firstEpisode: "Primeiro episódio", noEpisodesYet: "Não há lista de episódios para este título.", studio: "Estúdio", length: "Duração",
  sorts: {
    trending: "Em alta", popular: "Populares", score: "Mais bem avaliados", newest: "Mais recentes", oldest: "Mais antigos", updated: "Atualizados recentemente",
    favorites: "Mais queridos", az: "A a Z", za: "Z a A",
  },
  kinds: { TV: "Série de TV", TV_SHORT: "Série curta", MOVIE: "Filme", OVA: "OVA", ONA: "Série web", SPECIAL: "Especial" },
  statuses: { RELEASING: "Em exibição", FINISHED: "Concluído", NOT_YET_RELEASED: "Ainda não lançado", HIATUS: "Em pausa", CANCELLED: "Cancelado" },
  relations: {
    SEQUEL: "Sequela", PREQUEL: "Prequela", SIDE_STORY: "História paralela", PARENT: "História principal", SUMMARY: "Resumo",
    ALTERNATIVE: "Alternativa", SPIN_OFF: "Derivado", ADAPTATION: "Adaptação", OTHER: "Relacionado", CHARACTER: "Mesmas personagens",
  },
};

const it: MyWords = {
  browse: "Esplora", tags: "Tag", random: "Casuale", collapse: "Comprimi il menu", expand: "Espandi il menu", mainMenu: "Menu principale",
  skipToContent: "Vai al contenuto", openSearch: "Cerca", searchTitles: "Cerca titoli", recentSearches: "Ricerche recenti",
  clearRecent: "Cancella", suggestions: "Suggerimenti", seeAll: "Vedi tutto", open: "Apri", back: "Indietro",
  rowTrending: "Di tendenza", rowNewest: "Più recenti", rowPopular: "Più popolari", rowTop: "Più votati", rowUpdated: "Aggiornati di recente",
  episodesCount: "{n} episodi", minutesShort: "{n} min", pageN: "Pagina {n}",
  includeTags: "Tag da includere", excludeTags: "Tag da escludere", genresPanel: "Generi", searchInTags: "Cerca nei tag",
  chosenCount: "{n} scelti", apply: "Applica", openFilters: "Tag e generi", noTagMatch: "Nessun tag corrisponde.", included: "Incluso",
  excluded: "Escluso", removeChip: "Rimuovi {name}", tapToCycle: "Tocca una volta per includere, due per escludere.", otherFilters: "Tipo, stato e anno",
  yearFrom: "Dall'anno", yearTo: "All'anno", minScore: "Voto minimo", any: "Tutti", sortBy: "Ordina per",
  tagGroups: "Gruppi di tag", tagsInGroup: "{n} tag", moreTags: "Altri tag", lessTags: "Meno tag", tagsIntro: "Scegli un gruppo e poi un tag per vedere i titoli.",
  relatedSeries: "Della stessa serie", moreLikeThis: "Altri simili", episodeStrip: "Episodi", nowSelected: "Selezionato",
  alsoKnownAs: "Noto anche come", wideMode: "Lettore largo", normalMode: "Lettore normale", players: "Lettore", sourcePick: "Fonte",
  usersOf: "{n} utenti", clearHistory: "Cancella la cronologia", remove: "Rimuovi", emptyResultsHint: "Prova con meno tag o un altro ordine.",
  firstEpisode: "Primo episodio", noEpisodesYet: "Nessun elenco di episodi per questo titolo.", studio: "Studio", length: "Durata",
  sorts: {
    trending: "Di tendenza", popular: "Popolari", score: "Più votati", newest: "Più recenti", oldest: "Più vecchi", updated: "Aggiornati di recente",
    favorites: "Più amati", az: "Da A a Z", za: "Da Z ad A",
  },
  kinds: { TV: "Serie TV", TV_SHORT: "Serie breve", MOVIE: "Film", OVA: "OVA", ONA: "Serie web", SPECIAL: "Speciale" },
  statuses: { RELEASING: "In corso", FINISHED: "Concluso", NOT_YET_RELEASED: "Non ancora uscito", HIATUS: "In pausa", CANCELLED: "Cancellato" },
  relations: {
    SEQUEL: "Seguito", PREQUEL: "Prequel", SIDE_STORY: "Storia parallela", PARENT: "Storia principale", SUMMARY: "Riassunto",
    ALTERNATIVE: "Alternativa", SPIN_OFF: "Spin-off", ADAPTATION: "Adattamento", OTHER: "Correlato", CHARACTER: "Stessi personaggi",
  },
};

const ru: MyWords = {
  browse: "Обзор", tags: "Теги", random: "Случайное", collapse: "Свернуть меню", expand: "Развернуть меню", mainMenu: "Главное меню",
  skipToContent: "Перейти к содержимому", openSearch: "Поиск", searchTitles: "Поиск по названиям", recentSearches: "Недавние запросы",
  clearRecent: "Очистить", suggestions: "Подсказки", seeAll: "Показать все", open: "Открыть", back: "Назад",
  rowTrending: "В тренде", rowNewest: "Новинки", rowPopular: "Самое популярное", rowTop: "С высоким рейтингом", rowUpdated: "Недавно обновлённые",
  episodesCount: "Серий: {n}", minutesShort: "{n} мин", pageN: "Страница {n}",
  includeTags: "Теги для включения", excludeTags: "Теги для исключения", genresPanel: "Жанры", searchInTags: "Искать в тегах",
  chosenCount: "Выбрано: {n}", apply: "Применить", openFilters: "Теги и жанры", noTagMatch: "Подходящих тегов нет.", included: "Включён",
  excluded: "Исключён", removeChip: "Убрать {name}", tapToCycle: "Нажмите один раз, чтобы включить, дважды — чтобы исключить.", otherFilters: "Тип, статус и год",
  yearFrom: "С года", yearTo: "По год", minScore: "Минимальная оценка", any: "Любой", sortBy: "Сортировка",
  tagGroups: "Группы тегов", tagsInGroup: "Тегов: {n}", moreTags: "Ещё теги", lessTags: "Меньше тегов", tagsIntro: "Выберите группу, затем тег, чтобы увидеть тайтлы.",
  relatedSeries: "Из той же серии", moreLikeThis: "Похожее", episodeStrip: "Серии", nowSelected: "Выбрано",
  alsoKnownAs: "Другие названия", wideMode: "Широкий плеер", normalMode: "Обычный плеер", players: "Плеер", sourcePick: "Источник",
  usersOf: "Пользователей: {n}", clearHistory: "Очистить историю", remove: "Убрать", emptyResultsHint: "Попробуйте меньше тегов или другую сортировку.",
  firstEpisode: "Первая серия", noEpisodesYet: "Для этого тайтла нет списка серий.", studio: "Студия", length: "Длительность",
  sorts: {
    trending: "В тренде", popular: "Популярные", score: "С высоким рейтингом", newest: "Новые", oldest: "Старые", updated: "Недавно обновлённые",
    favorites: "Самые любимые", az: "От А до Я", za: "От Я до А",
  },
  kinds: { TV: "ТВ-сериал", TV_SHORT: "Короткий сериал", MOVIE: "Фильм", OVA: "OVA", ONA: "Веб-сериал", SPECIAL: "Спецвыпуск" },
  statuses: { RELEASING: "Выходит", FINISHED: "Завершён", NOT_YET_RELEASED: "Ещё не вышел", HIATUS: "На паузе", CANCELLED: "Отменён" },
  relations: {
    SEQUEL: "Продолжение", PREQUEL: "Предыстория", SIDE_STORY: "Побочная история", PARENT: "Основная история", SUMMARY: "Краткий пересказ",
    ALTERNATIVE: "Альтернатива", SPIN_OFF: "Спин-офф", ADAPTATION: "Адаптация", OTHER: "Связанное", CHARACTER: "Те же персонажи",
  },
};

const pl: MyWords = {
  browse: "Przeglądaj", tags: "Tagi", random: "Losowo", collapse: "Zwiń menu", expand: "Rozwiń menu", mainMenu: "Menu główne",
  skipToContent: "Przejdź do treści", openSearch: "Szukaj", searchTitles: "Szukaj tytułów", recentSearches: "Ostatnie wyszukiwania",
  clearRecent: "Wyczyść", suggestions: "Podpowiedzi", seeAll: "Zobacz wszystkie", open: "Otwórz", back: "Wstecz",
  rowTrending: "Na topie", rowNewest: "Najnowsze", rowPopular: "Najpopularniejsze", rowTop: "Najwyżej oceniane", rowUpdated: "Ostatnio zaktualizowane",
  episodesCount: "Odcinki: {n}", minutesShort: "{n} min", pageN: "Strona {n}",
  includeTags: "Tagi do uwzględnienia", excludeTags: "Tagi do wykluczenia", genresPanel: "Gatunki", searchInTags: "Szukaj w tagach",
  chosenCount: "Wybrano: {n}", apply: "Zastosuj", openFilters: "Tagi i gatunki", noTagMatch: "Żaden tag nie pasuje.", included: "Uwzględniony",
  excluded: "Wykluczony", removeChip: "Usuń {name}", tapToCycle: "Dotknij raz, aby uwzględnić, dwa razy, aby wykluczyć.", otherFilters: "Typ, status i rok",
  yearFrom: "Od roku", yearTo: "Do roku", minScore: "Minimalna ocena", any: "Dowolny", sortBy: "Sortuj według",
  tagGroups: "Grupy tagów", tagsInGroup: "Tagów: {n}", moreTags: "Więcej tagów", lessTags: "Mniej tagów", tagsIntro: "Wybierz grupę, a potem tag, aby zobaczyć tytuły.",
  relatedSeries: "Z tej samej serii", moreLikeThis: "Podobne tytuły", episodeStrip: "Odcinki", nowSelected: "Wybrany",
  alsoKnownAs: "Znany także jako", wideMode: "Szeroki odtwarzacz", normalMode: "Zwykły odtwarzacz", players: "Odtwarzacz", sourcePick: "Źródło",
  usersOf: "Użytkownicy: {n}", clearHistory: "Wyczyść historię", remove: "Usuń", emptyResultsHint: "Spróbuj z mniejszą liczbą tagów lub innym sortowaniem.",
  firstEpisode: "Pierwszy odcinek", noEpisodesYet: "Brak listy odcinków dla tego tytułu.", studio: "Studio", length: "Czas trwania",
  sorts: {
    trending: "Na topie", popular: "Popularne", score: "Najwyżej oceniane", newest: "Najnowsze", oldest: "Najstarsze", updated: "Ostatnio zaktualizowane",
    favorites: "Najbardziej lubiane", az: "Od A do Z", za: "Od Z do A",
  },
  kinds: { TV: "Serial TV", TV_SHORT: "Krótki serial", MOVIE: "Film", OVA: "OVA", ONA: "Serial internetowy", SPECIAL: "Odcinek specjalny" },
  statuses: { RELEASING: "Wychodzi", FINISHED: "Zakończony", NOT_YET_RELEASED: "Jeszcze nie wyszedł", HIATUS: "Wstrzymany", CANCELLED: "Anulowany" },
  relations: {
    SEQUEL: "Kontynuacja", PREQUEL: "Prequel", SIDE_STORY: "Historia poboczna", PARENT: "Główna historia", SUMMARY: "Streszczenie",
    ALTERNATIVE: "Wersja alternatywna", SPIN_OFF: "Spin-off", ADAPTATION: "Adaptacja", OTHER: "Powiązane", CHARACTER: "Te same postacie",
  },
};

const tr: MyWords = {
  browse: "Göz at", tags: "Etiketler", random: "Rastgele", collapse: "Menüyü daralt", expand: "Menüyü genişlet", mainMenu: "Ana menü",
  skipToContent: "İçeriğe geç", openSearch: "Ara", searchTitles: "Başlık ara", recentSearches: "Son aramalar",
  clearRecent: "Temizle", suggestions: "Öneriler", seeAll: "Tümünü gör", open: "Aç", back: "Geri",
  rowTrending: "Şu an popüler", rowNewest: "En yeniler", rowPopular: "En popülerler", rowTop: "En yüksek puanlılar", rowUpdated: "Son güncellenenler",
  episodesCount: "{n} bölüm", minutesShort: "{n} dk", pageN: "Sayfa {n}",
  includeTags: "Dahil edilecek etiketler", excludeTags: "Hariç tutulacak etiketler", genresPanel: "Türler", searchInTags: "Etiketlerde ara",
  chosenCount: "{n} seçildi", apply: "Uygula", openFilters: "Etiketler ve türler", noTagMatch: "Eşleşen etiket yok.", included: "Dahil",
  excluded: "Hariç", removeChip: "{name} etiketini kaldır", tapToCycle: "Dahil etmek için bir, hariç tutmak için iki kez dokunun.", otherFilters: "Tür, durum ve yıl",
  yearFrom: "Başlangıç yılı", yearTo: "Bitiş yılı", minScore: "En düşük puan", any: "Hepsi", sortBy: "Sırala",
  tagGroups: "Etiket grupları", tagsInGroup: "{n} etiket", moreTags: "Daha fazla etiket", lessTags: "Daha az etiket", tagsIntro: "Bir grup, sonra bir etiket seçerek başlıkları gör.",
  relatedSeries: "Aynı seriden", moreLikeThis: "Buna benzer", episodeStrip: "Bölümler", nowSelected: "Seçili",
  alsoKnownAs: "Diğer adları", wideMode: "Geniş oynatıcı", normalMode: "Normal oynatıcı", players: "Oynatıcı", sourcePick: "Kaynak",
  usersOf: "{n} kullanıcı", clearHistory: "Geçmişi temizle", remove: "Kaldır", emptyResultsHint: "Daha az etiket veya başka bir sıralama deneyin.",
  firstEpisode: "İlk bölüm", noEpisodesYet: "Bu başlık için bölüm listesi yok.", studio: "Stüdyo", length: "Süre",
  sorts: {
    trending: "Yükselenler", popular: "Popüler", score: "En yüksek puanlı", newest: "En yeni", oldest: "En eski", updated: "Son güncellenen",
    favorites: "En çok sevilen", az: "A'dan Z'ye", za: "Z'den A'ya",
  },
  kinds: { TV: "TV dizisi", TV_SHORT: "Kısa dizi", MOVIE: "Film", OVA: "OVA", ONA: "Web dizisi", SPECIAL: "Özel bölüm" },
  statuses: { RELEASING: "Yayında", FINISHED: "Tamamlandı", NOT_YET_RELEASED: "Henüz çıkmadı", HIATUS: "Ara verildi", CANCELLED: "İptal edildi" },
  relations: {
    SEQUEL: "Devam", PREQUEL: "Öncül", SIDE_STORY: "Yan hikâye", PARENT: "Ana hikâye", SUMMARY: "Özet",
    ALTERNATIVE: "Alternatif", SPIN_OFF: "Yan ürün", ADAPTATION: "Uyarlama", OTHER: "İlgili", CHARACTER: "Aynı karakterler",
  },
};

const words: Record<Language, MyWords> = { en, fr, ar, de, nl, sv, da, nb, fi, es, pt, it, ru, pl, tr };

export const myWords = (language: string): MyWords => words[language as Language] ?? en;

/** "{n}" and other markers in a word. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

/** A word from one of the enum tables, or the raw value made readable. */
export const enumWord = (table: Record<string, string>, value: string) =>
  table[value] ?? value.toLowerCase().replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
