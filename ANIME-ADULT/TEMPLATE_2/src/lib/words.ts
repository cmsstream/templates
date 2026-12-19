// The words of this template that kit/text.ts does not have. All 15 languages: TypeScript finds a missing key.
export type Language = "en" | "fr" | "ar" | "de" | "nl" | "sv" | "da" | "nb" | "fi" | "es" | "pt" | "it" | "ru" | "pl" | "tr";

const en = {
  seriesList: "Series list", years: "Years", latestReleases: "Latest releases", recentlyUpdated: "Recently updated", topRated: "Top rated",
  older: "Older", newer: "Newer", pageN: "Page {n}", pagination: "Pages", releasedIn: "Released in {year}", inGenre: "Genre: {name}",
  studio: "Studio", released: "Released", readMore: "Read more", summary: "Summary", otherNames: "Other names", length: "Length",
  minutes: "min", listedBy: "Listed by", advancedSearch: "Advanced search", keywords: "Keywords", anyType: "Any type",
  anyStatus: "Any status", yearFrom: "Year from", yearTo: "Year to", minScore: "Minimum score", sortBy: "Sort by", tags: "Tags",
  anyScore: "Any score", viewIndex: "Index", viewPosters: "Posters", lettersNote: "Letters jump inside the titles loaded on this page.",
  otherLetter: "#", relatedSeries: "Related series", previousEpisode: "Previous episode", nextEpisode: "Next episode",
  otherEpisodes: "Other episodes", lightsOff: "Lights off", lightsOn: "Lights on", stage: "Player", clearAll: "Clear all",
  remove: "Remove", viewed: "Recently viewed", breadcrumb: "Breadcrumb", skipToContent: "Skip to content", mainMenu: "Main menu",
  adultBadge: "18+", moreEpisodes: "+{n} more", allGenres: "All genres", emptyHistory: "Nothing viewed yet.", episodeList: "Episode list",
  noEpisodeList: "The catalog has no episode list for this series.", showAllEpisodes: "Show all {n} episodes",
  sorts: {
    trending: "Trending", popular: "Most popular", score: "Highest score", newest: "Newest", oldest: "Oldest",
    updated: "Recently updated", favorites: "Most favorited", az: "Title A to Z", za: "Title Z to A",
  },
  kinds: { TV: "TV series", TV_SHORT: "Short TV", MOVIE: "Movie", OVA: "OVA", ONA: "ONA", SPECIAL: "Special" },
  statuses: {
    RELEASING: "Ongoing", FINISHED: "Finished", NOT_YET_RELEASED: "Not yet released", HIATUS: "On hiatus", CANCELLED: "Cancelled",
  },
  relations: {
    ADAPTATION: "Adaptation", PREQUEL: "Prequel", SEQUEL: "Sequel", PARENT: "Parent story", SIDE_STORY: "Side story",
    CHARACTER: "Shared characters", SUMMARY: "Summary", ALTERNATIVE: "Alternative", SPIN_OFF: "Spin-off", OTHER: "Other",
    SOURCE: "Source", COMPILATION: "Compilation", CONTAINS: "Contains",
  },
};
export type MyWords = typeof en;

const fr: MyWords = {
  seriesList: "Liste des séries", years: "Années", latestReleases: "Dernières sorties", recentlyUpdated: "Mis à jour récemment", topRated: "Les mieux notés",
  older: "Plus anciens", newer: "Plus récents", pageN: "Page {n}", pagination: "Pages", releasedIn: "Sorties de {year}", inGenre: "Genre : {name}",
  studio: "Studio", released: "Sortie", readMore: "Lire la suite", summary: "Résumé", otherNames: "Autres noms", length: "Durée",
  minutes: "min", listedBy: "Listé par", advancedSearch: "Recherche avancée", keywords: "Mots-clés", anyType: "Tous les types",
  anyStatus: "Tous les statuts", yearFrom: "Année de", yearTo: "Année à", minScore: "Note minimale", sortBy: "Trier par", tags: "Tags",
  anyScore: "Toute note", viewIndex: "Index", viewPosters: "Affiches", lettersNote: "Les lettres sautent dans les titres chargés sur cette page.",
  otherLetter: "#", relatedSeries: "Séries liées", previousEpisode: "Épisode précédent", nextEpisode: "Épisode suivant",
  otherEpisodes: "Autres épisodes", lightsOff: "Éteindre la lumière", lightsOn: "Allumer la lumière", stage: "Lecteur", clearAll: "Tout effacer",
  remove: "Retirer", viewed: "Vus récemment", breadcrumb: "Fil d'Ariane", skipToContent: "Aller au contenu", mainMenu: "Menu principal",
  adultBadge: "18+", moreEpisodes: "+{n} de plus", allGenres: "Tous les genres", emptyHistory: "Rien de consulté pour l'instant.", episodeList: "Liste des épisodes",
  noEpisodeList: "Le catalogue n'a pas de liste d'épisodes pour cette série.", showAllEpisodes: "Afficher les {n} épisodes",
  sorts: {
    trending: "Tendance", popular: "Les plus populaires", score: "Meilleure note", newest: "Plus récents", oldest: "Plus anciens",
    updated: "Mis à jour récemment", favorites: "Les plus aimés", az: "Titre de A à Z", za: "Titre de Z à A",
  },
  kinds: { TV: "Série TV", TV_SHORT: "Court TV", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Spécial" },
  statuses: {
    RELEASING: "En cours", FINISHED: "Terminé", NOT_YET_RELEASED: "Pas encore sorti", HIATUS: "En pause", CANCELLED: "Annulé",
  },
  relations: {
    ADAPTATION: "Adaptation", PREQUEL: "Préquelle", SEQUEL: "Suite", PARENT: "Histoire principale", SIDE_STORY: "Histoire parallèle",
    CHARACTER: "Personnages communs", SUMMARY: "Résumé", ALTERNATIVE: "Version alternative", SPIN_OFF: "Dérivé", OTHER: "Autre",
    SOURCE: "Source", COMPILATION: "Compilation", CONTAINS: "Contient",
  },
};

const ar: MyWords = {
  seriesList: "قائمة المسلسلات", years: "السنوات", latestReleases: "أحدث الإصدارات", recentlyUpdated: "محدّث مؤخرًا", topRated: "الأعلى تقييمًا",
  older: "الأقدم", newer: "الأحدث", pageN: "صفحة {n}", pagination: "الصفحات", releasedIn: "إصدارات {year}", inGenre: "التصنيف: {name}",
  studio: "الاستوديو", released: "تاريخ الإصدار", readMore: "اقرأ المزيد", summary: "الملخص", otherNames: "أسماء أخرى", length: "المدة",
  minutes: "د", listedBy: "مُدرج لدى", advancedSearch: "بحث متقدم", keywords: "كلمات البحث", anyType: "أي نوع",
  anyStatus: "أي حالة", yearFrom: "من سنة", yearTo: "إلى سنة", minScore: "الحد الأدنى للتقييم", sortBy: "ترتيب حسب", tags: "الوسوم",
  anyScore: "أي تقييم", viewIndex: "فهرس", viewPosters: "ملصقات", lettersNote: "الحروف تنتقل داخل العناوين المحمّلة في هذه الصفحة.",
  otherLetter: "#", relatedSeries: "مسلسلات ذات صلة", previousEpisode: "الحلقة السابقة", nextEpisode: "الحلقة التالية",
  otherEpisodes: "حلقات أخرى", lightsOff: "إطفاء الإضاءة", lightsOn: "تشغيل الإضاءة", stage: "المشغّل", clearAll: "مسح الكل",
  remove: "إزالة", viewed: "شوهد مؤخرًا", breadcrumb: "مسار التنقل", skipToContent: "انتقل إلى المحتوى", mainMenu: "القائمة الرئيسية",
  adultBadge: "+18", moreEpisodes: "+{n} أخرى", allGenres: "كل التصنيفات", emptyHistory: "لم تفتح أي شيء بعد.", episodeList: "قائمة الحلقات",
  noEpisodeList: "لا تحتوي القائمة على قائمة حلقات لهذا المسلسل.", showAllEpisodes: "عرض كل الحلقات ({n})",
  sorts: {
    trending: "الأكثر رواجًا", popular: "الأكثر شعبية", score: "الأعلى تقييمًا", newest: "الأحدث", oldest: "الأقدم",
    updated: "محدّث مؤخرًا", favorites: "الأكثر تفضيلًا", az: "العنوان من أ إلى ي", za: "العنوان من ي إلى أ",
  },
  kinds: { TV: "مسلسل تلفزيوني", TV_SHORT: "تلفزيوني قصير", MOVIE: "فيلم", OVA: "OVA", ONA: "ONA", SPECIAL: "خاص" },
  statuses: {
    RELEASING: "مستمر", FINISHED: "مكتمل", NOT_YET_RELEASED: "لم يصدر بعد", HIATUS: "متوقف مؤقتًا", CANCELLED: "ملغى",
  },
  relations: {
    ADAPTATION: "اقتباس", PREQUEL: "الجزء السابق", SEQUEL: "الجزء التالي", PARENT: "القصة الأصلية", SIDE_STORY: "قصة جانبية",
    CHARACTER: "شخصيات مشتركة", SUMMARY: "ملخص", ALTERNATIVE: "نسخة بديلة", SPIN_OFF: "عمل مشتق", OTHER: "أخرى",
    SOURCE: "المصدر", COMPILATION: "تجميعة", CONTAINS: "يحتوي على",
  },
};

const de: MyWords = {
  seriesList: "Serienliste", years: "Jahre", latestReleases: "Neueste Veröffentlichungen", recentlyUpdated: "Zuletzt aktualisiert", topRated: "Bestbewertet",
  older: "Älter", newer: "Neuer", pageN: "Seite {n}", pagination: "Seiten", releasedIn: "Erschienen {year}", inGenre: "Genre: {name}",
  studio: "Studio", released: "Erschienen", readMore: "Weiterlesen", summary: "Zusammenfassung", otherNames: "Andere Namen", length: "Länge",
  minutes: "Min.", listedBy: "Gelistet von", advancedSearch: "Erweiterte Suche", keywords: "Stichwörter", anyType: "Beliebiger Typ",
  anyStatus: "Beliebiger Status", yearFrom: "Jahr von", yearTo: "Jahr bis", minScore: "Mindestwertung", sortBy: "Sortieren nach", tags: "Tags",
  anyScore: "Beliebige Wertung", viewIndex: "Verzeichnis", viewPosters: "Poster", lettersNote: "Die Buchstaben springen innerhalb der auf dieser Seite geladenen Titel.",
  otherLetter: "#", relatedSeries: "Verwandte Serien", previousEpisode: "Vorherige Folge", nextEpisode: "Nächste Folge",
  otherEpisodes: "Weitere Folgen", lightsOff: "Licht aus", lightsOn: "Licht an", stage: "Player", clearAll: "Alles löschen",
  remove: "Entfernen", viewed: "Zuletzt angesehen", breadcrumb: "Brotkrumen-Navigation", skipToContent: "Zum Inhalt springen", mainMenu: "Hauptmenü",
  adultBadge: "18+", moreEpisodes: "+{n} weitere", allGenres: "Alle Genres", emptyHistory: "Noch nichts angesehen.", episodeList: "Folgenliste",
  noEpisodeList: "Der Katalog hat keine Folgenliste für diese Serie.", showAllEpisodes: "Alle {n} Folgen anzeigen",
  sorts: {
    trending: "Im Trend", popular: "Beliebteste", score: "Beste Wertung", newest: "Neueste", oldest: "Älteste",
    updated: "Zuletzt aktualisiert", favorites: "Meist favorisiert", az: "Titel A bis Z", za: "Titel Z bis A",
  },
  kinds: { TV: "TV-Serie", TV_SHORT: "Kurze TV-Serie", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Special" },
  statuses: {
    RELEASING: "Laufend", FINISHED: "Abgeschlossen", NOT_YET_RELEASED: "Noch nicht erschienen", HIATUS: "Pausiert", CANCELLED: "Abgebrochen",
  },
  relations: {
    ADAPTATION: "Adaption", PREQUEL: "Vorgeschichte", SEQUEL: "Fortsetzung", PARENT: "Hauptgeschichte", SIDE_STORY: "Nebengeschichte",
    CHARACTER: "Gemeinsame Figuren", SUMMARY: "Zusammenfassung", ALTERNATIVE: "Alternative", SPIN_OFF: "Spin-off", OTHER: "Sonstiges",
    SOURCE: "Quelle", COMPILATION: "Zusammenstellung", CONTAINS: "Enthält",
  },
};

const nl: MyWords = {
  seriesList: "Serielijst", years: "Jaren", latestReleases: "Nieuwste uitgaven", recentlyUpdated: "Onlangs bijgewerkt", topRated: "Hoogst beoordeeld",
  older: "Ouder", newer: "Nieuwer", pageN: "Pagina {n}", pagination: "Pagina's", releasedIn: "Uitgebracht in {year}", inGenre: "Genre: {name}",
  studio: "Studio", released: "Uitgebracht", readMore: "Lees meer", summary: "Samenvatting", otherNames: "Andere namen", length: "Lengte",
  minutes: "min", listedBy: "Vermeld door", advancedSearch: "Uitgebreid zoeken", keywords: "Zoekwoorden", anyType: "Elk type",
  anyStatus: "Elke status", yearFrom: "Jaar van", yearTo: "Jaar tot", minScore: "Minimale score", sortBy: "Sorteren op", tags: "Tags",
  anyScore: "Elke score", viewIndex: "Index", viewPosters: "Posters", lettersNote: "De letters springen binnen de titels die op deze pagina zijn geladen.",
  otherLetter: "#", relatedSeries: "Gerelateerde series", previousEpisode: "Vorige aflevering", nextEpisode: "Volgende aflevering",
  otherEpisodes: "Andere afleveringen", lightsOff: "Licht uit", lightsOn: "Licht aan", stage: "Speler", clearAll: "Alles wissen",
  remove: "Verwijderen", viewed: "Onlangs bekeken", breadcrumb: "Kruimelpad", skipToContent: "Naar de inhoud", mainMenu: "Hoofdmenu",
  adultBadge: "18+", moreEpisodes: "+{n} meer", allGenres: "Alle genres", emptyHistory: "Nog niets bekeken.", episodeList: "Afleveringenlijst",
  noEpisodeList: "De catalogus heeft geen afleveringenlijst voor deze serie.", showAllEpisodes: "Alle {n} afleveringen tonen",
  sorts: {
    trending: "Trending", popular: "Populairst", score: "Hoogste score", newest: "Nieuwste", oldest: "Oudste",
    updated: "Onlangs bijgewerkt", favorites: "Meest favoriet", az: "Titel A tot Z", za: "Titel Z tot A",
  },
  kinds: { TV: "Tv-serie", TV_SHORT: "Korte tv-serie", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Special" },
  statuses: {
    RELEASING: "Lopend", FINISHED: "Afgerond", NOT_YET_RELEASED: "Nog niet uitgebracht", HIATUS: "Gepauzeerd", CANCELLED: "Geannuleerd",
  },
  relations: {
    ADAPTATION: "Bewerking", PREQUEL: "Prequel", SEQUEL: "Vervolg", PARENT: "Hoofdverhaal", SIDE_STORY: "Zijverhaal",
    CHARACTER: "Gedeelde personages", SUMMARY: "Samenvatting", ALTERNATIVE: "Alternatief", SPIN_OFF: "Spin-off", OTHER: "Overig",
    SOURCE: "Bron", COMPILATION: "Compilatie", CONTAINS: "Bevat",
  },
};

const sv: MyWords = {
  seriesList: "Serielista", years: "År", latestReleases: "Senaste utgåvor", recentlyUpdated: "Nyligen uppdaterade", topRated: "Högst betyg",
  older: "Äldre", newer: "Nyare", pageN: "Sida {n}", pagination: "Sidor", releasedIn: "Utgivet {year}", inGenre: "Genre: {name}",
  studio: "Studio", released: "Utgiven", readMore: "Läs mer", summary: "Sammanfattning", otherNames: "Andra namn", length: "Längd",
  minutes: "min", listedBy: "Listad av", advancedSearch: "Avancerad sökning", keywords: "Sökord", anyType: "Alla typer",
  anyStatus: "Alla statusar", yearFrom: "År från", yearTo: "År till", minScore: "Lägsta betyg", sortBy: "Sortera efter", tags: "Taggar",
  anyScore: "Alla betyg", viewIndex: "Index", viewPosters: "Affischer", lettersNote: "Bokstäverna hoppar inom de titlar som är laddade på den här sidan.",
  otherLetter: "#", relatedSeries: "Relaterade serier", previousEpisode: "Föregående avsnitt", nextEpisode: "Nästa avsnitt",
  otherEpisodes: "Andra avsnitt", lightsOff: "Släck ljuset", lightsOn: "Tänd ljuset", stage: "Spelare", clearAll: "Rensa allt",
  remove: "Ta bort", viewed: "Nyligen visade", breadcrumb: "Sökväg", skipToContent: "Hoppa till innehåll", mainMenu: "Huvudmeny",
  adultBadge: "18+", moreEpisodes: "+{n} till", allGenres: "Alla genrer", emptyHistory: "Inget visat ännu.", episodeList: "Avsnittslista",
  noEpisodeList: "Katalogen har ingen avsnittslista för den här serien.", showAllEpisodes: "Visa alla {n} avsnitt",
  sorts: {
    trending: "Trendande", popular: "Mest populära", score: "Högst betyg", newest: "Nyaste", oldest: "Äldsta",
    updated: "Nyligen uppdaterade", favorites: "Mest favoritmarkerade", az: "Titel A till Ö", za: "Titel Ö till A",
  },
  kinds: { TV: "TV-serie", TV_SHORT: "Kort TV-serie", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Special" },
  statuses: {
    RELEASING: "Pågående", FINISHED: "Avslutad", NOT_YET_RELEASED: "Inte utgiven än", HIATUS: "Pausad", CANCELLED: "Inställd",
  },
  relations: {
    ADAPTATION: "Bearbetning", PREQUEL: "Förhistoria", SEQUEL: "Fortsättning", PARENT: "Huvudberättelse", SIDE_STORY: "Sidoberättelse",
    CHARACTER: "Gemensamma karaktärer", SUMMARY: "Sammanfattning", ALTERNATIVE: "Alternativ", SPIN_OFF: "Spin-off", OTHER: "Övrigt",
    SOURCE: "Källa", COMPILATION: "Sammanställning", CONTAINS: "Innehåller",
  },
};

const da: MyWords = {
  seriesList: "Serieliste", years: "År", latestReleases: "Seneste udgivelser", recentlyUpdated: "For nylig opdateret", topRated: "Bedst bedømt",
  older: "Ældre", newer: "Nyere", pageN: "Side {n}", pagination: "Sider", releasedIn: "Udgivet i {year}", inGenre: "Genre: {name}",
  studio: "Studie", released: "Udgivet", readMore: "Læs mere", summary: "Resumé", otherNames: "Andre navne", length: "Længde",
  minutes: "min", listedBy: "Opført af", advancedSearch: "Avanceret søgning", keywords: "Søgeord", anyType: "Alle typer",
  anyStatus: "Alle statusser", yearFrom: "År fra", yearTo: "År til", minScore: "Mindste bedømmelse", sortBy: "Sortér efter", tags: "Tags",
  anyScore: "Alle bedømmelser", viewIndex: "Indeks", viewPosters: "Plakater", lettersNote: "Bogstaverne hopper inden for de titler, der er indlæst på denne side.",
  otherLetter: "#", relatedSeries: "Relaterede serier", previousEpisode: "Forrige afsnit", nextEpisode: "Næste afsnit",
  otherEpisodes: "Andre afsnit", lightsOff: "Sluk lyset", lightsOn: "Tænd lyset", stage: "Afspiller", clearAll: "Ryd alt",
  remove: "Fjern", viewed: "Set for nylig", breadcrumb: "Brødkrummesti", skipToContent: "Gå til indhold", mainMenu: "Hovedmenu",
  adultBadge: "18+", moreEpisodes: "+{n} mere", allGenres: "Alle genrer", emptyHistory: "Intet set endnu.", episodeList: "Afsnitsliste",
  noEpisodeList: "Kataloget har ingen afsnitsliste for denne serie.", showAllEpisodes: "Vis alle {n} afsnit",
  sorts: {
    trending: "Populær lige nu", popular: "Mest populære", score: "Højeste bedømmelse", newest: "Nyeste", oldest: "Ældste",
    updated: "For nylig opdateret", favorites: "Mest favoritmarkeret", az: "Titel A til Å", za: "Titel Å til A",
  },
  kinds: { TV: "Tv-serie", TV_SHORT: "Kort tv-serie", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Special" },
  statuses: {
    RELEASING: "Igangværende", FINISHED: "Afsluttet", NOT_YET_RELEASED: "Ikke udgivet endnu", HIATUS: "På pause", CANCELLED: "Aflyst",
  },
  relations: {
    ADAPTATION: "Bearbejdelse", PREQUEL: "Forhistorie", SEQUEL: "Fortsættelse", PARENT: "Hovedhistorie", SIDE_STORY: "Sidehistorie",
    CHARACTER: "Fælles figurer", SUMMARY: "Resumé", ALTERNATIVE: "Alternativ", SPIN_OFF: "Spin-off", OTHER: "Andet",
    SOURCE: "Kilde", COMPILATION: "Samling", CONTAINS: "Indeholder",
  },
};

const nb: MyWords = {
  seriesList: "Serieliste", years: "År", latestReleases: "Siste utgivelser", recentlyUpdated: "Nylig oppdatert", topRated: "Best vurdert",
  older: "Eldre", newer: "Nyere", pageN: "Side {n}", pagination: "Sider", releasedIn: "Utgitt i {year}", inGenre: "Sjanger: {name}",
  studio: "Studio", released: "Utgitt", readMore: "Les mer", summary: "Sammendrag", otherNames: "Andre navn", length: "Lengde",
  minutes: "min", listedBy: "Oppført av", advancedSearch: "Avansert søk", keywords: "Søkeord", anyType: "Alle typer",
  anyStatus: "Alle statuser", yearFrom: "År fra", yearTo: "År til", minScore: "Laveste vurdering", sortBy: "Sorter etter", tags: "Tagger",
  anyScore: "Alle vurderinger", viewIndex: "Indeks", viewPosters: "Plakater", lettersNote: "Bokstavene hopper innenfor titlene som er lastet på denne siden.",
  otherLetter: "#", relatedSeries: "Relaterte serier", previousEpisode: "Forrige episode", nextEpisode: "Neste episode",
  otherEpisodes: "Andre episoder", lightsOff: "Slå av lyset", lightsOn: "Slå på lyset", stage: "Spiller", clearAll: "Tøm alt",
  remove: "Fjern", viewed: "Nylig vist", breadcrumb: "Brødsmulesti", skipToContent: "Hopp til innhold", mainMenu: "Hovedmeny",
  adultBadge: "18+", moreEpisodes: "+{n} til", allGenres: "Alle sjangere", emptyHistory: "Ingenting vist ennå.", episodeList: "Episodeliste",
  noEpisodeList: "Katalogen har ingen episodeliste for denne serien.", showAllEpisodes: "Vis alle {n} episodene",
  sorts: {
    trending: "Populær nå", popular: "Mest populære", score: "Høyest vurdering", newest: "Nyeste", oldest: "Eldste",
    updated: "Nylig oppdatert", favorites: "Mest favorittmerket", az: "Tittel A til Å", za: "Tittel Å til A",
  },
  kinds: { TV: "TV-serie", TV_SHORT: "Kort TV-serie", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Spesial" },
  statuses: {
    RELEASING: "Pågående", FINISHED: "Avsluttet", NOT_YET_RELEASED: "Ikke utgitt ennå", HIATUS: "På pause", CANCELLED: "Avlyst",
  },
  relations: {
    ADAPTATION: "Bearbeiding", PREQUEL: "Forhistorie", SEQUEL: "Fortsettelse", PARENT: "Hovedhistorie", SIDE_STORY: "Sidehistorie",
    CHARACTER: "Felles figurer", SUMMARY: "Sammendrag", ALTERNATIVE: "Alternativ", SPIN_OFF: "Spin-off", OTHER: "Annet",
    SOURCE: "Kilde", COMPILATION: "Samling", CONTAINS: "Inneholder",
  },
};

const fi: MyWords = {
  seriesList: "Sarjalista", years: "Vuodet", latestReleases: "Uusimmat julkaisut", recentlyUpdated: "Äskettäin päivitetyt", topRated: "Parhaiten arvioidut",
  older: "Vanhemmat", newer: "Uudemmat", pageN: "Sivu {n}", pagination: "Sivut", releasedIn: "Julkaistu vuonna {year}", inGenre: "Tyylilaji: {name}",
  studio: "Studio", released: "Julkaistu", readMore: "Lue lisää", summary: "Yhteenveto", otherNames: "Muut nimet", length: "Kesto",
  minutes: "min", listedBy: "Listannut", advancedSearch: "Tarkennettu haku", keywords: "Hakusanat", anyType: "Mikä tahansa tyyppi",
  anyStatus: "Mikä tahansa tila", yearFrom: "Vuodesta", yearTo: "Vuoteen", minScore: "Pienin arvosana", sortBy: "Järjestä", tags: "Tunnisteet",
  anyScore: "Mikä tahansa arvosana", viewIndex: "Hakemisto", viewPosters: "Julisteet", lettersNote: "Kirjaimet siirtyvät tälle sivulle ladattujen nimikkeiden sisällä.",
  otherLetter: "#", relatedSeries: "Liittyvät sarjat", previousEpisode: "Edellinen jakso", nextEpisode: "Seuraava jakso",
  otherEpisodes: "Muut jaksot", lightsOff: "Sammuta valo", lightsOn: "Sytytä valo", stage: "Soitin", clearAll: "Tyhjennä kaikki",
  remove: "Poista", viewed: "Äskettäin katsotut", breadcrumb: "Polku", skipToContent: "Siirry sisältöön", mainMenu: "Päävalikko",
  adultBadge: "18+", moreEpisodes: "+{n} lisää", allGenres: "Kaikki tyylilajit", emptyHistory: "Ei vielä katsottua.", episodeList: "Jaksolista",
  noEpisodeList: "Luettelossa ei ole jaksolistaa tälle sarjalle.", showAllEpisodes: "Näytä kaikki {n} jaksoa",
  sorts: {
    trending: "Nousussa", popular: "Suosituimmat", score: "Korkein arvosana", newest: "Uusimmat", oldest: "Vanhimmat",
    updated: "Äskettäin päivitetyt", favorites: "Eniten suosikiksi merkityt", az: "Nimi A–Ö", za: "Nimi Ö–A",
  },
  kinds: { TV: "TV-sarja", TV_SHORT: "Lyhyt TV-sarja", MOVIE: "Elokuva", OVA: "OVA", ONA: "ONA", SPECIAL: "Erikoisjakso" },
  statuses: {
    RELEASING: "Käynnissä", FINISHED: "Päättynyt", NOT_YET_RELEASED: "Ei vielä julkaistu", HIATUS: "Tauolla", CANCELLED: "Peruttu",
  },
  relations: {
    ADAPTATION: "Sovitus", PREQUEL: "Esiosa", SEQUEL: "Jatko-osa", PARENT: "Pääjuoni", SIDE_STORY: "Sivujuoni",
    CHARACTER: "Yhteiset hahmot", SUMMARY: "Yhteenveto", ALTERNATIVE: "Vaihtoehtoinen", SPIN_OFF: "Sivutuote", OTHER: "Muu",
    SOURCE: "Lähde", COMPILATION: "Kooste", CONTAINS: "Sisältää",
  },
};

const es: MyWords = {
  seriesList: "Lista de series", years: "Años", latestReleases: "Últimos estrenos", recentlyUpdated: "Actualizado recientemente", topRated: "Mejor valoradas",
  older: "Anteriores", newer: "Más recientes", pageN: "Página {n}", pagination: "Páginas", releasedIn: "Estrenos de {year}", inGenre: "Género: {name}",
  studio: "Estudio", released: "Estreno", readMore: "Leer más", summary: "Sinopsis", otherNames: "Otros nombres", length: "Duración",
  minutes: "min", listedBy: "En la lista de", advancedSearch: "Búsqueda avanzada", keywords: "Palabras clave", anyType: "Cualquier tipo",
  anyStatus: "Cualquier estado", yearFrom: "Año desde", yearTo: "Año hasta", minScore: "Puntuación mínima", sortBy: "Ordenar por", tags: "Etiquetas",
  anyScore: "Cualquier puntuación", viewIndex: "Índice", viewPosters: "Carteles", lettersNote: "Las letras saltan dentro de los títulos cargados en esta página.",
  otherLetter: "#", relatedSeries: "Series relacionadas", previousEpisode: "Episodio anterior", nextEpisode: "Episodio siguiente",
  otherEpisodes: "Otros episodios", lightsOff: "Apagar la luz", lightsOn: "Encender la luz", stage: "Reproductor", clearAll: "Borrar todo",
  remove: "Quitar", viewed: "Vistos recientemente", breadcrumb: "Ruta de navegación", skipToContent: "Saltar al contenido", mainMenu: "Menú principal",
  adultBadge: "+18", moreEpisodes: "+{n} más", allGenres: "Todos los géneros", emptyHistory: "Todavía no has visto nada.", episodeList: "Lista de episodios",
  noEpisodeList: "El catálogo no tiene lista de episodios para esta serie.", showAllEpisodes: "Mostrar los {n} episodios",
  sorts: {
    trending: "Tendencia", popular: "Más populares", score: "Mejor puntuación", newest: "Más nuevas", oldest: "Más antiguas",
    updated: "Actualizado recientemente", favorites: "Más favoritas", az: "Título de A a Z", za: "Título de Z a A",
  },
  kinds: { TV: "Serie de TV", TV_SHORT: "Serie corta de TV", MOVIE: "Película", OVA: "OVA", ONA: "ONA", SPECIAL: "Especial" },
  statuses: {
    RELEASING: "En emisión", FINISHED: "Finalizada", NOT_YET_RELEASED: "Aún sin estrenar", HIATUS: "En pausa", CANCELLED: "Cancelada",
  },
  relations: {
    ADAPTATION: "Adaptación", PREQUEL: "Precuela", SEQUEL: "Secuela", PARENT: "Historia principal", SIDE_STORY: "Historia paralela",
    CHARACTER: "Personajes compartidos", SUMMARY: "Resumen", ALTERNATIVE: "Alternativa", SPIN_OFF: "Spin-off", OTHER: "Otro",
    SOURCE: "Fuente", COMPILATION: "Recopilación", CONTAINS: "Contiene",
  },
};

const pt: MyWords = {
  seriesList: "Lista de séries", years: "Anos", latestReleases: "Últimos lançamentos", recentlyUpdated: "Atualizados recentemente", topRated: "Mais bem avaliadas",
  older: "Mais antigos", newer: "Mais recentes", pageN: "Página {n}", pagination: "Páginas", releasedIn: "Lançados em {year}", inGenre: "Género: {name}",
  studio: "Estúdio", released: "Lançamento", readMore: "Ler mais", summary: "Sinopse", otherNames: "Outros nomes", length: "Duração",
  minutes: "min", listedBy: "Na lista de", advancedSearch: "Pesquisa avançada", keywords: "Palavras-chave", anyType: "Qualquer tipo",
  anyStatus: "Qualquer estado", yearFrom: "Ano de", yearTo: "Ano até", minScore: "Nota mínima", sortBy: "Ordenar por", tags: "Etiquetas",
  anyScore: "Qualquer nota", viewIndex: "Índice", viewPosters: "Cartazes", lettersNote: "As letras saltam dentro dos títulos carregados nesta página.",
  otherLetter: "#", relatedSeries: "Séries relacionadas", previousEpisode: "Episódio anterior", nextEpisode: "Próximo episódio",
  otherEpisodes: "Outros episódios", lightsOff: "Apagar a luz", lightsOn: "Acender a luz", stage: "Leitor", clearAll: "Limpar tudo",
  remove: "Remover", viewed: "Vistos recentemente", breadcrumb: "Caminho de navegação", skipToContent: "Saltar para o conteúdo", mainMenu: "Menu principal",
  adultBadge: "+18", moreEpisodes: "+{n} mais", allGenres: "Todos os géneros", emptyHistory: "Ainda não viu nada.", episodeList: "Lista de episódios",
  noEpisodeList: "O catálogo não tem lista de episódios para esta série.", showAllEpisodes: "Mostrar os {n} episódios",
  sorts: {
    trending: "Em alta", popular: "Mais populares", score: "Melhor nota", newest: "Mais novos", oldest: "Mais antigos",
    updated: "Atualizados recentemente", favorites: "Mais favoritos", az: "Título de A a Z", za: "Título de Z a A",
  },
  kinds: { TV: "Série de TV", TV_SHORT: "Série curta de TV", MOVIE: "Filme", OVA: "OVA", ONA: "ONA", SPECIAL: "Especial" },
  statuses: {
    RELEASING: "Em exibição", FINISHED: "Concluída", NOT_YET_RELEASED: "Ainda não lançada", HIATUS: "Em pausa", CANCELLED: "Cancelada",
  },
  relations: {
    ADAPTATION: "Adaptação", PREQUEL: "Prequela", SEQUEL: "Sequência", PARENT: "História principal", SIDE_STORY: "História paralela",
    CHARACTER: "Personagens partilhadas", SUMMARY: "Resumo", ALTERNATIVE: "Alternativa", SPIN_OFF: "Spin-off", OTHER: "Outro",
    SOURCE: "Fonte", COMPILATION: "Compilação", CONTAINS: "Contém",
  },
};

const it: MyWords = {
  seriesList: "Elenco delle serie", years: "Anni", latestReleases: "Ultime uscite", recentlyUpdated: "Aggiornati di recente", topRated: "Più votate",
  older: "Più vecchi", newer: "Più recenti", pageN: "Pagina {n}", pagination: "Pagine", releasedIn: "Uscite del {year}", inGenre: "Genere: {name}",
  studio: "Studio", released: "Uscita", readMore: "Leggi tutto", summary: "Trama", otherNames: "Altri nomi", length: "Durata",
  minutes: "min", listedBy: "In lista per", advancedSearch: "Ricerca avanzata", keywords: "Parole chiave", anyType: "Qualsiasi tipo",
  anyStatus: "Qualsiasi stato", yearFrom: "Anno da", yearTo: "Anno a", minScore: "Voto minimo", sortBy: "Ordina per", tags: "Tag",
  anyScore: "Qualsiasi voto", viewIndex: "Indice", viewPosters: "Locandine", lettersNote: "Le lettere saltano tra i titoli caricati in questa pagina.",
  otherLetter: "#", relatedSeries: "Serie correlate", previousEpisode: "Episodio precedente", nextEpisode: "Episodio successivo",
  otherEpisodes: "Altri episodi", lightsOff: "Spegni la luce", lightsOn: "Accendi la luce", stage: "Lettore", clearAll: "Cancella tutto",
  remove: "Rimuovi", viewed: "Visti di recente", breadcrumb: "Percorso", skipToContent: "Vai al contenuto", mainMenu: "Menu principale",
  adultBadge: "18+", moreEpisodes: "+{n} altri", allGenres: "Tutti i generi", emptyHistory: "Non hai ancora visto nulla.", episodeList: "Elenco degli episodi",
  noEpisodeList: "Il catalogo non ha un elenco di episodi per questa serie.", showAllEpisodes: "Mostra tutti i {n} episodi",
  sorts: {
    trending: "In tendenza", popular: "Più popolari", score: "Voto più alto", newest: "Più recenti", oldest: "Più vecchi",
    updated: "Aggiornati di recente", favorites: "Più preferiti", az: "Titolo dalla A alla Z", za: "Titolo dalla Z alla A",
  },
  kinds: { TV: "Serie TV", TV_SHORT: "Serie TV breve", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Speciale" },
  statuses: {
    RELEASING: "In corso", FINISHED: "Concluso", NOT_YET_RELEASED: "Non ancora uscito", HIATUS: "In pausa", CANCELLED: "Cancellato",
  },
  relations: {
    ADAPTATION: "Adattamento", PREQUEL: "Prequel", SEQUEL: "Sequel", PARENT: "Storia principale", SIDE_STORY: "Storia parallela",
    CHARACTER: "Personaggi in comune", SUMMARY: "Riassunto", ALTERNATIVE: "Alternativa", SPIN_OFF: "Spin-off", OTHER: "Altro",
    SOURCE: "Fonte", COMPILATION: "Raccolta", CONTAINS: "Contiene",
  },
};

const ru: MyWords = {
  seriesList: "Список сериалов", years: "Годы", latestReleases: "Последние выпуски", recentlyUpdated: "Недавно обновлены", topRated: "Лучшие по оценке",
  older: "Старее", newer: "Новее", pageN: "Страница {n}", pagination: "Страницы", releasedIn: "Вышло в {year}", inGenre: "Жанр: {name}",
  studio: "Студия", released: "Выход", readMore: "Читать далее", summary: "Описание", otherNames: "Другие названия", length: "Длительность",
  minutes: "мин", listedBy: "В списках у", advancedSearch: "Расширенный поиск", keywords: "Ключевые слова", anyType: "Любой тип",
  anyStatus: "Любой статус", yearFrom: "Год от", yearTo: "Год до", minScore: "Минимальная оценка", sortBy: "Сортировать по", tags: "Теги",
  anyScore: "Любая оценка", viewIndex: "Указатель", viewPosters: "Постеры", lettersNote: "Буквы переходят внутри названий, загруженных на этой странице.",
  otherLetter: "#", relatedSeries: "Связанные сериалы", previousEpisode: "Предыдущая серия", nextEpisode: "Следующая серия",
  otherEpisodes: "Другие серии", lightsOff: "Выключить свет", lightsOn: "Включить свет", stage: "Плеер", clearAll: "Очистить всё",
  remove: "Убрать", viewed: "Недавно просмотрено", breadcrumb: "Навигационная цепочка", skipToContent: "К содержимому", mainMenu: "Главное меню",
  adultBadge: "18+", moreEpisodes: "ещё +{n}", allGenres: "Все жанры", emptyHistory: "Пока ничего не просмотрено.", episodeList: "Список серий",
  noEpisodeList: "В каталоге нет списка серий для этого сериала.", showAllEpisodes: "Показать все серии ({n})",
  sorts: {
    trending: "В тренде", popular: "Самые популярные", score: "Высокая оценка", newest: "Новые", oldest: "Старые",
    updated: "Недавно обновлены", favorites: "Чаще в избранном", az: "Название А–Я", za: "Название Я–А",
  },
  kinds: { TV: "ТВ-сериал", TV_SHORT: "Короткий ТВ-сериал", MOVIE: "Фильм", OVA: "OVA", ONA: "ONA", SPECIAL: "Спецвыпуск" },
  statuses: {
    RELEASING: "Выходит", FINISHED: "Завершён", NOT_YET_RELEASED: "Ещё не вышел", HIATUS: "На паузе", CANCELLED: "Отменён",
  },
  relations: {
    ADAPTATION: "Экранизация", PREQUEL: "Приквел", SEQUEL: "Продолжение", PARENT: "Основная история", SIDE_STORY: "Побочная история",
    CHARACTER: "Общие персонажи", SUMMARY: "Краткое содержание", ALTERNATIVE: "Альтернатива", SPIN_OFF: "Спин-офф", OTHER: "Другое",
    SOURCE: "Первоисточник", COMPILATION: "Сборник", CONTAINS: "Содержит",
  },
};

const pl: MyWords = {
  seriesList: "Lista serii", years: "Lata", latestReleases: "Najnowsze premiery", recentlyUpdated: "Ostatnio zaktualizowane", topRated: "Najwyżej oceniane",
  older: "Starsze", newer: "Nowsze", pageN: "Strona {n}", pagination: "Strony", releasedIn: "Premiery z {year}", inGenre: "Gatunek: {name}",
  studio: "Studio", released: "Premiera", readMore: "Czytaj dalej", summary: "Opis", otherNames: "Inne nazwy", length: "Czas trwania",
  minutes: "min", listedBy: "Na listach", advancedSearch: "Wyszukiwanie zaawansowane", keywords: "Słowa kluczowe", anyType: "Dowolny typ",
  anyStatus: "Dowolny status", yearFrom: "Rok od", yearTo: "Rok do", minScore: "Minimalna ocena", sortBy: "Sortuj według", tags: "Tagi",
  anyScore: "Dowolna ocena", viewIndex: "Indeks", viewPosters: "Plakaty", lettersNote: "Litery przechodzą w obrębie tytułów załadowanych na tej stronie.",
  otherLetter: "#", relatedSeries: "Powiązane serie", previousEpisode: "Poprzedni odcinek", nextEpisode: "Następny odcinek",
  otherEpisodes: "Inne odcinki", lightsOff: "Wyłącz światło", lightsOn: "Włącz światło", stage: "Odtwarzacz", clearAll: "Wyczyść wszystko",
  remove: "Usuń", viewed: "Ostatnio oglądane", breadcrumb: "Ścieżka nawigacji", skipToContent: "Przejdź do treści", mainMenu: "Menu główne",
  adultBadge: "18+", moreEpisodes: "+{n} więcej", allGenres: "Wszystkie gatunki", emptyHistory: "Nic jeszcze nie oglądano.", episodeList: "Lista odcinków",
  noEpisodeList: "Katalog nie ma listy odcinków dla tej serii.", showAllEpisodes: "Pokaż wszystkie odcinki ({n})",
  sorts: {
    trending: "Na fali", popular: "Najpopularniejsze", score: "Najwyższa ocena", newest: "Najnowsze", oldest: "Najstarsze",
    updated: "Ostatnio zaktualizowane", favorites: "Najczęściej w ulubionych", az: "Tytuł od A do Z", za: "Tytuł od Z do A",
  },
  kinds: { TV: "Serial TV", TV_SHORT: "Krótki serial TV", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Odcinek specjalny" },
  statuses: {
    RELEASING: "W trakcie emisji", FINISHED: "Zakończone", NOT_YET_RELEASED: "Jeszcze niewydane", HIATUS: "Wstrzymane", CANCELLED: "Anulowane",
  },
  relations: {
    ADAPTATION: "Adaptacja", PREQUEL: "Prequel", SEQUEL: "Kontynuacja", PARENT: "Główna historia", SIDE_STORY: "Historia poboczna",
    CHARACTER: "Wspólne postacie", SUMMARY: "Streszczenie", ALTERNATIVE: "Wersja alternatywna", SPIN_OFF: "Spin-off", OTHER: "Inne",
    SOURCE: "Źródło", COMPILATION: "Kompilacja", CONTAINS: "Zawiera",
  },
};

const tr: MyWords = {
  seriesList: "Seri listesi", years: "Yıllar", latestReleases: "Son çıkanlar", recentlyUpdated: "Yakın zamanda güncellenenler", topRated: "En yüksek puanlılar",
  older: "Daha eski", newer: "Daha yeni", pageN: "Sayfa {n}", pagination: "Sayfalar", releasedIn: "{year} yılında çıkanlar", inGenre: "Tür: {name}",
  studio: "Stüdyo", released: "Çıkış", readMore: "Devamını oku", summary: "Özet", otherNames: "Diğer adlar", length: "Süre",
  minutes: "dk", listedBy: "Listeleyen", advancedSearch: "Gelişmiş arama", keywords: "Anahtar kelimeler", anyType: "Herhangi bir tür",
  anyStatus: "Herhangi bir durum", yearFrom: "Başlangıç yılı", yearTo: "Bitiş yılı", minScore: "En düşük puan", sortBy: "Sırala", tags: "Etiketler",
  anyScore: "Herhangi bir puan", viewIndex: "Dizin", viewPosters: "Posterler", lettersNote: "Harfler, bu sayfada yüklenen başlıkların içinde gezinir.",
  otherLetter: "#", relatedSeries: "İlgili seriler", previousEpisode: "Önceki bölüm", nextEpisode: "Sonraki bölüm",
  otherEpisodes: "Diğer bölümler", lightsOff: "Işığı kapat", lightsOn: "Işığı aç", stage: "Oynatıcı", clearAll: "Tümünü temizle",
  remove: "Kaldır", viewed: "Son görüntülenenler", breadcrumb: "Gezinti yolu", skipToContent: "İçeriğe geç", mainMenu: "Ana menü",
  adultBadge: "18+", moreEpisodes: "+{n} daha", allGenres: "Tüm türler", emptyHistory: "Henüz bir şey görüntülenmedi.", episodeList: "Bölüm listesi",
  noEpisodeList: "Katalogda bu seri için bölüm listesi yok.", showAllEpisodes: "{n} bölümün tümünü göster",
  sorts: {
    trending: "Yükselişte", popular: "En popüler", score: "En yüksek puan", newest: "En yeni", oldest: "En eski",
    updated: "Yakın zamanda güncellenen", favorites: "En çok favorilenen", az: "Başlık A'dan Z'ye", za: "Başlık Z'den A'ya",
  },
  kinds: { TV: "TV dizisi", TV_SHORT: "Kısa TV dizisi", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Özel" },
  statuses: {
    RELEASING: "Devam ediyor", FINISHED: "Tamamlandı", NOT_YET_RELEASED: "Henüz çıkmadı", HIATUS: "Ara verildi", CANCELLED: "İptal edildi",
  },
  relations: {
    ADAPTATION: "Uyarlama", PREQUEL: "Öncül", SEQUEL: "Devam", PARENT: "Ana hikâye", SIDE_STORY: "Yan hikâye",
    CHARACTER: "Ortak karakterler", SUMMARY: "Özet", ALTERNATIVE: "Alternatif", SPIN_OFF: "Yan ürün", OTHER: "Diğer",
    SOURCE: "Kaynak", COMPILATION: "Derleme", CONTAINS: "İçerir",
  },
};

const words: Record<Language, MyWords> = { en, fr, ar, de, nl, sv, da, nb, fi, es, pt, it, ru, pl, tr };

/** The words of this template in one language. An unknown language shows English. */
export const myWords = (language: string): MyWords => words[language as Language] ?? en;

/** Put a number or a name in a text such as "+{n} more". */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));

/** A word from a group (sorts, kinds, statuses, relations), or the raw value when the group does not know it. */
export const pick = (group: Record<string, string>, key: string) => group[key] ?? key.replace(/_/g, " ").toLowerCase();
