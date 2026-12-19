// The words of this template that kit/text.ts does not have, in the 15 languages. {n}, {name}, {date}, {total} are filled by fill().
export type Language = "en" | "fr" | "ar" | "de" | "nl" | "sv" | "da" | "nb" | "fi" | "es" | "pt" | "it" | "ru" | "pl" | "tr";

const en = {
  newComics: "New comics", series: "Series", allSeries: "All series", publishers: "Publishers",
  publisher: "Publisher", issue: "Issue", issues: "Issues", issueNo: "Issue #{n}", seeAll: "See all", featuredSeries: "Featured series",
  readNow: "Read now", newestFirst: "Newest first", oldestFirst: "Oldest first", sortNameZA: "Name Z-A", sortOldestAdded: "Oldest added",
  creators: "Creators", credits: "Credits", storyArc: "Story arc", facts: "Facts", factPages: "Pages", factPrice: "Price", onSale: "On sale",
  moreFrom: "More from {name}", sinceYear: "Since {n}", issueCount: "{n} issues", weekOf: "Week of {date}", earlier: "Earlier", later: "Later",
  tabAll: "All", appearances: "{n} appearances", anyPublisher: "All publishers", noPages: "This issue has no pages to read yet.",
  pageOf: "Page {n} of {total}", prevPage: "Previous page", nextPage: "Next page", doublePage: "Double page", singlePage: "Single page",
  closeReader: "Close reader", prevIssue: "Previous issue", nextIssue: "Next issue", noIssues: "No issues are listed for this series yet.",
  noCharacters: "No character has this name.", resultsCount: "{n} results", tagline: "Comics, series and characters", skipToContent: "Skip to content",
  recentlyOpened: "Recently opened", clearAll: "Clear all", removeItem: "Remove", justReleased: "Just released",
  menuNewDesc: "The newest issues, week by week.", menuSeriesDesc: "Every series, from A to Z.",
  menuCharactersDesc: "Heroes, villains and everyone between.", menuPublishersDesc: "The houses behind the books.",
  reader: "Reader", browse: "Browse", backToSeries: "Back to series", roleWriter: "Writer", rolePenciler: "Penciler", roleInker: "Inker",
  roleColorist: "Colorist", roleLetterer: "Letterer", roleEditor: "Editor", roleCover: "Cover artist", roleArtist: "Artist",
  roleCreator: "Creator", roleOther: "Other", retryNow: "Try again", emptyHistory: "Issues you open show up here.", catalogNote: "Data: Comic Vine and Metron",
};
export type MyWords = typeof en;

const fr: MyWords = {
  newComics: "Nouveaux comics", series: "Séries", allSeries: "Toutes les séries", publishers: "Éditeurs",
  publisher: "Éditeur", issue: "Numéro", issues: "Numéros", issueNo: "Numéro {n}", seeAll: "Voir tout", featuredSeries: "Séries à la une",
  readNow: "Lire maintenant", newestFirst: "Les plus récents d'abord", oldestFirst: "Les plus anciens d'abord", sortNameZA: "Nom Z-A", sortOldestAdded: "Ajoutés il y a longtemps",
  creators: "Créateurs", credits: "Générique", storyArc: "Arc narratif", facts: "Informations", factPages: "Pages", factPrice: "Prix", onSale: "En vente le",
  moreFrom: "Plus de {name}", sinceYear: "Depuis {n}", issueCount: "{n} numéros", weekOf: "Semaine du {date}", earlier: "Plus tôt", later: "Plus tard",
  tabAll: "Tout", appearances: "{n} apparitions", anyPublisher: "Tous les éditeurs", noPages: "Ce numéro n'a pas encore de pages à lire.",
  pageOf: "Page {n} sur {total}", prevPage: "Page précédente", nextPage: "Page suivante", doublePage: "Double page", singlePage: "Page simple",
  closeReader: "Fermer le lecteur", prevIssue: "Numéro précédent", nextIssue: "Numéro suivant", noIssues: "Aucun numéro n'est encore listé pour cette série.",
  noCharacters: "Aucun personnage ne porte ce nom.", resultsCount: "{n} résultats", tagline: "Comics, séries et personnages", skipToContent: "Aller au contenu",
  recentlyOpened: "Ouverts récemment", clearAll: "Tout effacer", removeItem: "Retirer", justReleased: "Vient de sortir",
  menuNewDesc: "Les derniers numéros, semaine après semaine.", menuSeriesDesc: "Toutes les séries, de A à Z.",
  menuCharactersDesc: "Héros, méchants et tous les autres.", menuPublishersDesc: "Les maisons derrière les albums.",
  reader: "Lecteur", browse: "Parcourir", backToSeries: "Retour à la série", roleWriter: "Scénariste", rolePenciler: "Dessinateur", roleInker: "Encreur",
  roleColorist: "Coloriste", roleLetterer: "Lettreur", roleEditor: "Éditeur", roleCover: "Artiste de couverture", roleArtist: "Artiste",
  roleCreator: "Créateur", roleOther: "Autre", retryNow: "Réessayer", emptyHistory: "Les numéros que vous ouvrez s'affichent ici.", catalogNote: "Données : Comic Vine et Metron",
};

const ar: MyWords = {
  newComics: "كوميكس جديدة", series: "السلاسل", allSeries: "كل السلاسل", publishers: "الناشرون",
  publisher: "الناشر", issue: "العدد", issues: "الأعداد", issueNo: "العدد {n}", seeAll: "عرض الكل", featuredSeries: "سلاسل مميزة",
  readNow: "اقرأ الآن", newestFirst: "الأحدث أولًا", oldestFirst: "الأقدم أولًا", sortNameZA: "الاسم ي-أ", sortOldestAdded: "الأقدم إضافة",
  creators: "المبدعون", credits: "فريق العمل", storyArc: "القوس القصصي", facts: "معلومات", factPages: "الصفحات", factPrice: "السعر", onSale: "تاريخ الصدور",
  moreFrom: "المزيد من {name}", sinceYear: "منذ {n}", issueCount: "{n} عددًا", weekOf: "أسبوع {date}", earlier: "الأقدم", later: "الأحدث",
  tabAll: "الكل", appearances: "{n} ظهورًا", anyPublisher: "كل الناشرين", noPages: "لا توجد صفحات للقراءة في هذا العدد بعد.",
  pageOf: "الصفحة {n} من {total}", prevPage: "الصفحة السابقة", nextPage: "الصفحة التالية", doublePage: "صفحتان معًا", singlePage: "صفحة واحدة",
  closeReader: "إغلاق القارئ", prevIssue: "العدد السابق", nextIssue: "العدد التالي", noIssues: "لا توجد أعداد مسجّلة لهذه السلسلة بعد.",
  noCharacters: "لا توجد شخصية بهذا الاسم.", resultsCount: "{n} نتيجة", tagline: "كوميكس وسلاسل وشخصيات", skipToContent: "انتقل إلى المحتوى",
  recentlyOpened: "فُتحت مؤخرًا", clearAll: "مسح الكل", removeItem: "إزالة", justReleased: "صدر للتو",
  menuNewDesc: "أحدث الأعداد أسبوعًا بعد أسبوع.", menuSeriesDesc: "كل السلاسل من الألف إلى الياء.",
  menuCharactersDesc: "أبطال وأشرار وكل من بينهم.", menuPublishersDesc: "الدور التي تقف خلف الكتب.",
  reader: "القارئ", browse: "تصفّح", backToSeries: "العودة إلى السلسلة", roleWriter: "الكاتب", rolePenciler: "الرسّام", roleInker: "المحبِّر",
  roleColorist: "الملوِّن", roleLetterer: "كاتب الحروف", roleEditor: "المحرر", roleCover: "رسّام الغلاف", roleArtist: "الفنان",
  roleCreator: "المبتكر", roleOther: "أخرى", retryNow: "حاول مجددًا", emptyHistory: "تظهر هنا الأعداد التي تفتحها.", catalogNote: "البيانات: Comic Vine و Metron",
};

const de: MyWords = {
  newComics: "Neue Comics", series: "Serien", allSeries: "Alle Serien", publishers: "Verlage",
  publisher: "Verlag", issue: "Ausgabe", issues: "Ausgaben", issueNo: "Ausgabe {n}", seeAll: "Alle ansehen", featuredSeries: "Ausgewählte Serien",
  readNow: "Jetzt lesen", newestFirst: "Neueste zuerst", oldestFirst: "Älteste zuerst", sortNameZA: "Name Z-A", sortOldestAdded: "Zuerst hinzugefügt",
  creators: "Kreative", credits: "Mitwirkende", storyArc: "Handlungsbogen", facts: "Fakten", factPages: "Seiten", factPrice: "Preis", onSale: "Erscheinungsdatum",
  moreFrom: "Mehr von {name}", sinceYear: "Seit {n}", issueCount: "{n} Ausgaben", weekOf: "Woche vom {date}", earlier: "Früher", later: "Später",
  tabAll: "Alle", appearances: "{n} Auftritte", anyPublisher: "Alle Verlage", noPages: "Diese Ausgabe hat noch keine Seiten zum Lesen.",
  pageOf: "Seite {n} von {total}", prevPage: "Vorherige Seite", nextPage: "Nächste Seite", doublePage: "Doppelseite", singlePage: "Einzelseite",
  closeReader: "Leser schließen", prevIssue: "Vorherige Ausgabe", nextIssue: "Nächste Ausgabe", noIssues: "Für diese Serie sind noch keine Ausgaben gelistet.",
  noCharacters: "Keine Figur hat diesen Namen.", resultsCount: "{n} Ergebnisse", tagline: "Comics, Serien und Figuren", skipToContent: "Zum Inhalt springen",
  recentlyOpened: "Zuletzt geöffnet", clearAll: "Alles löschen", removeItem: "Entfernen", justReleased: "Gerade erschienen",
  menuNewDesc: "Die neuesten Ausgaben, Woche für Woche.", menuSeriesDesc: "Alle Serien von A bis Z.",
  menuCharactersDesc: "Helden, Schurken und alle dazwischen.", menuPublishersDesc: "Die Häuser hinter den Heften.",
  reader: "Leser", browse: "Stöbern", backToSeries: "Zurück zur Serie", roleWriter: "Autor", rolePenciler: "Zeichner", roleInker: "Tuscher",
  roleColorist: "Koloristin", roleLetterer: "Letterer", roleEditor: "Redaktion", roleCover: "Covergestaltung", roleArtist: "Künstler",
  roleCreator: "Schöpfer", roleOther: "Sonstige", retryNow: "Erneut versuchen", emptyHistory: "Hier erscheinen die Ausgaben, die du öffnest.", catalogNote: "Daten: Comic Vine und Metron",
};

const nl: MyWords = {
  newComics: "Nieuwe comics", series: "Reeksen", allSeries: "Alle reeksen", publishers: "Uitgevers",
  publisher: "Uitgever", issue: "Nummer", issues: "Nummers", issueNo: "Nummer {n}", seeAll: "Alles bekijken", featuredSeries: "Uitgelichte reeksen",
  readNow: "Nu lezen", newestFirst: "Nieuwste eerst", oldestFirst: "Oudste eerst", sortNameZA: "Naam Z-A", sortOldestAdded: "Oudst toegevoegd",
  creators: "Makers", credits: "Credits", storyArc: "Verhaallijn", facts: "Feiten", factPages: "Pagina's", factPrice: "Prijs", onSale: "Verschijningsdatum",
  moreFrom: "Meer van {name}", sinceYear: "Sinds {n}", issueCount: "{n} nummers", weekOf: "Week van {date}", earlier: "Eerder", later: "Later",
  tabAll: "Alles", appearances: "{n} optredens", anyPublisher: "Alle uitgevers", noPages: "Dit nummer heeft nog geen pagina's om te lezen.",
  pageOf: "Pagina {n} van {total}", prevPage: "Vorige pagina", nextPage: "Volgende pagina", doublePage: "Dubbele pagina", singlePage: "Enkele pagina",
  closeReader: "Lezer sluiten", prevIssue: "Vorig nummer", nextIssue: "Volgend nummer", noIssues: "Voor deze reeks zijn nog geen nummers vermeld.",
  noCharacters: "Geen personage heeft deze naam.", resultsCount: "{n} resultaten", tagline: "Comics, reeksen en personages", skipToContent: "Naar de inhoud",
  recentlyOpened: "Onlangs geopend", clearAll: "Alles wissen", removeItem: "Verwijderen", justReleased: "Net verschenen",
  menuNewDesc: "De nieuwste nummers, week na week.", menuSeriesDesc: "Alle reeksen, van A tot Z.",
  menuCharactersDesc: "Helden, schurken en iedereen ertussen.", menuPublishersDesc: "De huizen achter de boeken.",
  reader: "Lezer", browse: "Bladeren", backToSeries: "Terug naar de reeks", roleWriter: "Scenarist", rolePenciler: "Tekenaar", roleInker: "Inkter",
  roleColorist: "Inkleurder", roleLetterer: "Letterzetter", roleEditor: "Redacteur", roleCover: "Omslagkunstenaar", roleArtist: "Kunstenaar",
  roleCreator: "Bedenker", roleOther: "Overig", retryNow: "Opnieuw proberen", emptyHistory: "Nummers die je opent verschijnen hier.", catalogNote: "Gegevens: Comic Vine en Metron",
};

const sv: MyWords = {
  newComics: "Nya serier", series: "Serier", allSeries: "Alla serier", publishers: "Förlag",
  publisher: "Förlag", issue: "Nummer", issues: "Nummer", issueNo: "Nummer {n}", seeAll: "Visa alla", featuredSeries: "Utvalda serier",
  readNow: "Läs nu", newestFirst: "Nyast först", oldestFirst: "Äldst först", sortNameZA: "Namn Ö-A", sortOldestAdded: "Äldst tillagda",
  creators: "Skapare", credits: "Medverkande", storyArc: "Berättelsebåge", facts: "Fakta", factPages: "Sidor", factPrice: "Pris", onSale: "Utgivningsdatum",
  moreFrom: "Mer från {name}", sinceYear: "Sedan {n}", issueCount: "{n} nummer", weekOf: "Vecka från {date}", earlier: "Tidigare", later: "Senare",
  tabAll: "Alla", appearances: "{n} framträdanden", anyPublisher: "Alla förlag", noPages: "Det här numret har inga sidor att läsa än.",
  pageOf: "Sida {n} av {total}", prevPage: "Föregående sida", nextPage: "Nästa sida", doublePage: "Uppslag", singlePage: "Enkel sida",
  closeReader: "Stäng läsaren", prevIssue: "Föregående nummer", nextIssue: "Nästa nummer", noIssues: "Inga nummer är listade för den här serien än.",
  noCharacters: "Ingen karaktär har det namnet.", resultsCount: "{n} resultat", tagline: "Serier, serieböcker och karaktärer", skipToContent: "Hoppa till innehållet",
  recentlyOpened: "Nyligen öppnade", clearAll: "Rensa allt", removeItem: "Ta bort", justReleased: "Nyss utgiven",
  menuNewDesc: "De nyaste numren, vecka för vecka.", menuSeriesDesc: "Alla serier, från A till Ö.",
  menuCharactersDesc: "Hjältar, skurkar och alla där emellan.", menuPublishersDesc: "Husen bakom böckerna.",
  reader: "Läsare", browse: "Bläddra", backToSeries: "Tillbaka till serien", roleWriter: "Manusförfattare", rolePenciler: "Tecknare", roleInker: "Tuschare",
  roleColorist: "Kolorist", roleLetterer: "Textare", roleEditor: "Redaktör", roleCover: "Omslagskonstnär", roleArtist: "Konstnär",
  roleCreator: "Skapare", roleOther: "Övrigt", retryNow: "Försök igen", emptyHistory: "Nummer du öppnar visas här.", catalogNote: "Data: Comic Vine och Metron",
};

const da: MyWords = {
  newComics: "Nye tegneserier", series: "Serier", allSeries: "Alle serier", publishers: "Forlag",
  publisher: "Forlag", issue: "Nummer", issues: "Numre", issueNo: "Nummer {n}", seeAll: "Se alle", featuredSeries: "Udvalgte serier",
  readNow: "Læs nu", newestFirst: "Nyeste først", oldestFirst: "Ældste først", sortNameZA: "Navn Å-A", sortOldestAdded: "Ældst tilføjet",
  creators: "Skabere", credits: "Medvirkende", storyArc: "Handlingsforløb", facts: "Fakta", factPages: "Sider", factPrice: "Pris", onSale: "Udgivelsesdato",
  moreFrom: "Mere fra {name}", sinceYear: "Siden {n}", issueCount: "{n} numre", weekOf: "Ugen fra {date}", earlier: "Tidligere", later: "Senere",
  tabAll: "Alle", appearances: "{n} optrædener", anyPublisher: "Alle forlag", noPages: "Dette nummer har endnu ingen sider at læse.",
  pageOf: "Side {n} af {total}", prevPage: "Forrige side", nextPage: "Næste side", doublePage: "Dobbeltside", singlePage: "Enkeltside",
  closeReader: "Luk læseren", prevIssue: "Forrige nummer", nextIssue: "Næste nummer", noIssues: "Der er endnu ingen numre for denne serie.",
  noCharacters: "Ingen figur har dette navn.", resultsCount: "{n} resultater", tagline: "Tegneserier, serier og figurer", skipToContent: "Gå til indholdet",
  recentlyOpened: "Åbnet for nylig", clearAll: "Ryd alt", removeItem: "Fjern", justReleased: "Lige udkommet",
  menuNewDesc: "De nyeste numre, uge for uge.", menuSeriesDesc: "Alle serier, fra A til Å.",
  menuCharactersDesc: "Helte, skurke og alle imellem.", menuPublishersDesc: "Husene bag bladene.",
  reader: "Læser", browse: "Gennemse", backToSeries: "Tilbage til serien", roleWriter: "Forfatter", rolePenciler: "Tegner", roleInker: "Tusher",
  roleColorist: "Koloristen", roleLetterer: "Tekstsætter", roleEditor: "Redaktør", roleCover: "Coverkunstner", roleArtist: "Kunstner",
  roleCreator: "Skaber", roleOther: "Andet", retryNow: "Prøv igen", emptyHistory: "Numre, du åbner, vises her.", catalogNote: "Data: Comic Vine og Metron",
};

const nb: MyWords = {
  newComics: "Nye tegneserier", series: "Serier", allSeries: "Alle serier", publishers: "Forlag",
  publisher: "Forlag", issue: "Nummer", issues: "Numre", issueNo: "Nummer {n}", seeAll: "Se alle", featuredSeries: "Utvalgte serier",
  readNow: "Les nå", newestFirst: "Nyeste først", oldestFirst: "Eldste først", sortNameZA: "Navn Å-A", sortOldestAdded: "Eldst lagt til",
  creators: "Skapere", credits: "Medvirkende", storyArc: "Handlingsbue", facts: "Fakta", factPages: "Sider", factPrice: "Pris", onSale: "Utgivelsesdato",
  moreFrom: "Mer fra {name}", sinceYear: "Siden {n}", issueCount: "{n} numre", weekOf: "Uken fra {date}", earlier: "Tidligere", later: "Senere",
  tabAll: "Alle", appearances: "{n} opptredener", anyPublisher: "Alle forlag", noPages: "Dette nummeret har ingen sider å lese ennå.",
  pageOf: "Side {n} av {total}", prevPage: "Forrige side", nextPage: "Neste side", doublePage: "Oppslag", singlePage: "Enkeltside",
  closeReader: "Lukk leseren", prevIssue: "Forrige nummer", nextIssue: "Neste nummer", noIssues: "Ingen numre er oppført for denne serien ennå.",
  noCharacters: "Ingen figur har dette navnet.", resultsCount: "{n} resultater", tagline: "Tegneserier, serier og figurer", skipToContent: "Gå til innholdet",
  recentlyOpened: "Nylig åpnet", clearAll: "Fjern alt", removeItem: "Fjern", justReleased: "Nettopp utgitt",
  menuNewDesc: "De nyeste numrene, uke for uke.", menuSeriesDesc: "Alle serier, fra A til Å.",
  menuCharactersDesc: "Helter, skurker og alle imellom.", menuPublishersDesc: "Husene bak bladene.",
  reader: "Leser", browse: "Bla gjennom", backToSeries: "Tilbake til serien", roleWriter: "Forfatter", rolePenciler: "Tegner", roleInker: "Tusjer",
  roleColorist: "Kolorist", roleLetterer: "Tekster", roleEditor: "Redaktør", roleCover: "Omslagskunstner", roleArtist: "Kunstner",
  roleCreator: "Skaper", roleOther: "Annet", retryNow: "Prøv igjen", emptyHistory: "Numre du åpner, vises her.", catalogNote: "Data: Comic Vine og Metron",
};

const fi: MyWords = {
  newComics: "Uudet sarjakuvat", series: "Sarjat", allSeries: "Kaikki sarjat", publishers: "Kustantajat",
  publisher: "Kustantaja", issue: "Numero", issues: "Numerot", issueNo: "Numero {n}", seeAll: "Näytä kaikki", featuredSeries: "Esillä olevat sarjat",
  readNow: "Lue nyt", newestFirst: "Uusimmat ensin", oldestFirst: "Vanhimmat ensin", sortNameZA: "Nimi Ö-A", sortOldestAdded: "Vanhimmat lisätyt",
  creators: "Tekijät", credits: "Tekijätiedot", storyArc: "Tarinakaari", facts: "Tiedot", factPages: "Sivut", factPrice: "Hinta", onSale: "Julkaisupäivä",
  moreFrom: "Lisää: {name}", sinceYear: "Vuodesta {n}", issueCount: "{n} numeroa", weekOf: "Viikko {date}", earlier: "Aiemmat", later: "Myöhemmät",
  tabAll: "Kaikki", appearances: "{n} esiintymistä", anyPublisher: "Kaikki kustantajat", noPages: "Tässä numerossa ei ole vielä luettavia sivuja.",
  pageOf: "Sivu {n} / {total}", prevPage: "Edellinen sivu", nextPage: "Seuraava sivu", doublePage: "Aukeama", singlePage: "Yksi sivu",
  closeReader: "Sulje lukija", prevIssue: "Edellinen numero", nextIssue: "Seuraava numero", noIssues: "Tälle sarjalle ei ole vielä listattu numeroita.",
  noCharacters: "Millään hahmolla ei ole tätä nimeä.", resultsCount: "{n} tulosta", tagline: "Sarjakuvat, sarjat ja hahmot", skipToContent: "Siirry sisältöön",
  recentlyOpened: "Viimeksi avatut", clearAll: "Tyhjennä kaikki", removeItem: "Poista", justReleased: "Juuri julkaistu",
  menuNewDesc: "Uusimmat numerot viikko viikolta.", menuSeriesDesc: "Kaikki sarjat A:sta Ö:hön.",
  menuCharactersDesc: "Sankareita, konnia ja kaikkia siltä väliltä.", menuPublishersDesc: "Talot albumien takana.",
  reader: "Lukija", browse: "Selaa", backToSeries: "Takaisin sarjaan", roleWriter: "Käsikirjoittaja", rolePenciler: "Piirtäjä", roleInker: "Mustaaja",
  roleColorist: "Värittäjä", roleLetterer: "Tekstaaja", roleEditor: "Toimittaja", roleCover: "Kansitaiteilija", roleArtist: "Taiteilija",
  roleCreator: "Luoja", roleOther: "Muu", retryNow: "Yritä uudelleen", emptyHistory: "Avaamasi numerot näkyvät tässä.", catalogNote: "Tiedot: Comic Vine ja Metron",
};

const es: MyWords = {
  newComics: "Cómics nuevos", series: "Series", allSeries: "Todas las series", publishers: "Editoriales",
  publisher: "Editorial", issue: "Número", issues: "Números", issueNo: "Número {n}", seeAll: "Ver todo", featuredSeries: "Series destacadas",
  readNow: "Leer ahora", newestFirst: "Más recientes primero", oldestFirst: "Más antiguos primero", sortNameZA: "Nombre Z-A", sortOldestAdded: "Añadidos hace más tiempo",
  creators: "Creadores", credits: "Créditos", storyArc: "Arco argumental", facts: "Datos", factPages: "Páginas", factPrice: "Precio", onSale: "A la venta",
  moreFrom: "Más de {name}", sinceYear: "Desde {n}", issueCount: "{n} números", weekOf: "Semana del {date}", earlier: "Anteriores", later: "Posteriores",
  tabAll: "Todo", appearances: "{n} apariciones", anyPublisher: "Todas las editoriales", noPages: "Este número aún no tiene páginas para leer.",
  pageOf: "Página {n} de {total}", prevPage: "Página anterior", nextPage: "Página siguiente", doublePage: "Doble página", singlePage: "Página simple",
  closeReader: "Cerrar lector", prevIssue: "Número anterior", nextIssue: "Número siguiente", noIssues: "Aún no hay números listados para esta serie.",
  noCharacters: "Ningún personaje tiene este nombre.", resultsCount: "{n} resultados", tagline: "Cómics, series y personajes", skipToContent: "Saltar al contenido",
  recentlyOpened: "Abiertos recientemente", clearAll: "Borrar todo", removeItem: "Quitar", justReleased: "Recién publicado",
  menuNewDesc: "Los números más nuevos, semana a semana.", menuSeriesDesc: "Todas las series, de la A a la Z.",
  menuCharactersDesc: "Héroes, villanos y todos los demás.", menuPublishersDesc: "Las casas detrás de los libros.",
  reader: "Lector", browse: "Explorar", backToSeries: "Volver a la serie", roleWriter: "Guionista", rolePenciler: "Dibujante", roleInker: "Entintador",
  roleColorist: "Colorista", roleLetterer: "Rotulista", roleEditor: "Editor", roleCover: "Artista de portada", roleArtist: "Artista",
  roleCreator: "Creador", roleOther: "Otro", retryNow: "Reintentar", emptyHistory: "Los números que abras aparecen aquí.", catalogNote: "Datos: Comic Vine y Metron",
};

const pt: MyWords = {
  newComics: "Novos quadrinhos", series: "Séries", allSeries: "Todas as séries", publishers: "Editoras",
  publisher: "Editora", issue: "Edição", issues: "Edições", issueNo: "Edição {n}", seeAll: "Ver tudo", featuredSeries: "Séries em destaque",
  readNow: "Ler agora", newestFirst: "Mais recentes primeiro", oldestFirst: "Mais antigas primeiro", sortNameZA: "Nome Z-A", sortOldestAdded: "Adicionadas há mais tempo",
  creators: "Criadores", credits: "Créditos", storyArc: "Arco de história", facts: "Informações", factPages: "Páginas", factPrice: "Preço", onSale: "À venda em",
  moreFrom: "Mais de {name}", sinceYear: "Desde {n}", issueCount: "{n} edições", weekOf: "Semana de {date}", earlier: "Anteriores", later: "Posteriores",
  tabAll: "Tudo", appearances: "{n} aparições", anyPublisher: "Todas as editoras", noPages: "Esta edição ainda não tem páginas para ler.",
  pageOf: "Página {n} de {total}", prevPage: "Página anterior", nextPage: "Próxima página", doublePage: "Página dupla", singlePage: "Página simples",
  closeReader: "Fechar leitor", prevIssue: "Edição anterior", nextIssue: "Próxima edição", noIssues: "Ainda não há edições listadas para esta série.",
  noCharacters: "Nenhum personagem tem este nome.", resultsCount: "{n} resultados", tagline: "Quadrinhos, séries e personagens", skipToContent: "Ir para o conteúdo",
  recentlyOpened: "Abertos recentemente", clearAll: "Limpar tudo", removeItem: "Remover", justReleased: "Acabou de sair",
  menuNewDesc: "As edições mais novas, semana a semana.", menuSeriesDesc: "Todas as séries, de A a Z.",
  menuCharactersDesc: "Heróis, vilões e todos os outros.", menuPublishersDesc: "As casas por trás dos livros.",
  reader: "Leitor", browse: "Explorar", backToSeries: "Voltar à série", roleWriter: "Roteirista", rolePenciler: "Desenhista", roleInker: "Arte-finalista",
  roleColorist: "Colorista", roleLetterer: "Letrista", roleEditor: "Editor", roleCover: "Artista da capa", roleArtist: "Artista",
  roleCreator: "Criador", roleOther: "Outro", retryNow: "Tentar de novo", emptyHistory: "As edições que você abrir aparecem aqui.", catalogNote: "Dados: Comic Vine e Metron",
};

const it: MyWords = {
  newComics: "Nuovi fumetti", series: "Serie", allSeries: "Tutte le serie", publishers: "Editori",
  publisher: "Editore", issue: "Numero", issues: "Numeri", issueNo: "Numero {n}", seeAll: "Vedi tutto", featuredSeries: "Serie in evidenza",
  readNow: "Leggi ora", newestFirst: "Prima i più recenti", oldestFirst: "Prima i più vecchi", sortNameZA: "Nome Z-A", sortOldestAdded: "Aggiunti da più tempo",
  creators: "Autori", credits: "Crediti", storyArc: "Arco narrativo", facts: "Informazioni", factPages: "Pagine", factPrice: "Prezzo", onSale: "In vendita dal",
  moreFrom: "Altro da {name}", sinceYear: "Dal {n}", issueCount: "{n} numeri", weekOf: "Settimana del {date}", earlier: "Precedenti", later: "Successivi",
  tabAll: "Tutto", appearances: "{n} apparizioni", anyPublisher: "Tutti gli editori", noPages: "Questo numero non ha ancora pagine da leggere.",
  pageOf: "Pagina {n} di {total}", prevPage: "Pagina precedente", nextPage: "Pagina successiva", doublePage: "Doppia pagina", singlePage: "Pagina singola",
  closeReader: "Chiudi il lettore", prevIssue: "Numero precedente", nextIssue: "Numero successivo", noIssues: "Per questa serie non ci sono ancora numeri.",
  noCharacters: "Nessun personaggio ha questo nome.", resultsCount: "{n} risultati", tagline: "Fumetti, serie e personaggi", skipToContent: "Vai al contenuto",
  recentlyOpened: "Aperti di recente", clearAll: "Cancella tutto", removeItem: "Rimuovi", justReleased: "Appena uscito",
  menuNewDesc: "I numeri più nuovi, settimana dopo settimana.", menuSeriesDesc: "Tutte le serie, dalla A alla Z.",
  menuCharactersDesc: "Eroi, cattivi e tutti gli altri.", menuPublishersDesc: "Le case dietro i fumetti.",
  reader: "Lettore", browse: "Sfoglia", backToSeries: "Torna alla serie", roleWriter: "Sceneggiatore", rolePenciler: "Disegnatore", roleInker: "Inchiostratore",
  roleColorist: "Colorista", roleLetterer: "Letterista", roleEditor: "Editor", roleCover: "Artista di copertina", roleArtist: "Artista",
  roleCreator: "Creatore", roleOther: "Altro", retryNow: "Riprova", emptyHistory: "I numeri che apri compaiono qui.", catalogNote: "Dati: Comic Vine e Metron",
};

const ru: MyWords = {
  newComics: "Новые комиксы", series: "Серии", allSeries: "Все серии", publishers: "Издательства",
  publisher: "Издательство", issue: "Выпуск", issues: "Выпуски", issueNo: "Выпуск {n}", seeAll: "Показать все", featuredSeries: "Избранные серии",
  readNow: "Читать", newestFirst: "Сначала новые", oldestFirst: "Сначала старые", sortNameZA: "Название Я-А", sortOldestAdded: "Давно добавленные",
  creators: "Создатели", credits: "Авторы", storyArc: "Сюжетная арка", facts: "Сведения", factPages: "Страницы", factPrice: "Цена", onSale: "В продаже с",
  moreFrom: "Ещё от {name}", sinceYear: "С {n} года", issueCount: "Выпусков: {n}", weekOf: "Неделя с {date}", earlier: "Раньше", later: "Позже",
  tabAll: "Всё", appearances: "Появлений: {n}", anyPublisher: "Все издательства", noPages: "У этого выпуска пока нет страниц для чтения.",
  pageOf: "Страница {n} из {total}", prevPage: "Предыдущая страница", nextPage: "Следующая страница", doublePage: "Разворот", singlePage: "Одна страница",
  closeReader: "Закрыть читалку", prevIssue: "Предыдущий выпуск", nextIssue: "Следующий выпуск", noIssues: "Для этой серии пока нет выпусков.",
  noCharacters: "Персонажа с таким именем нет.", resultsCount: "Результатов: {n}", tagline: "Комиксы, серии и персонажи", skipToContent: "К содержимому",
  recentlyOpened: "Недавно открытые", clearAll: "Очистить всё", removeItem: "Убрать", justReleased: "Только что вышло",
  menuNewDesc: "Свежие выпуски неделя за неделей.", menuSeriesDesc: "Все серии от А до Я.",
  menuCharactersDesc: "Герои, злодеи и все остальные.", menuPublishersDesc: "Дома, которые стоят за книгами.",
  reader: "Читалка", browse: "Обзор", backToSeries: "Назад к серии", roleWriter: "Сценарист", rolePenciler: "Художник", roleInker: "Тушёр",
  roleColorist: "Колорист", roleLetterer: "Леттерер", roleEditor: "Редактор", roleCover: "Художник обложки", roleArtist: "Художник",
  roleCreator: "Создатель", roleOther: "Другое", retryNow: "Повторить", emptyHistory: "Здесь появятся открытые вами выпуски.", catalogNote: "Данные: Comic Vine и Metron",
};

const pl: MyWords = {
  newComics: "Nowe komiksy", series: "Serie", allSeries: "Wszystkie serie", publishers: "Wydawcy",
  publisher: "Wydawca", issue: "Zeszyt", issues: "Zeszyty", issueNo: "Zeszyt {n}", seeAll: "Zobacz wszystko", featuredSeries: "Wyróżnione serie",
  readNow: "Czytaj teraz", newestFirst: "Najnowsze najpierw", oldestFirst: "Najstarsze najpierw", sortNameZA: "Nazwa Z-A", sortOldestAdded: "Najdawniej dodane",
  creators: "Twórcy", credits: "Autorzy", storyArc: "Wątek fabularny", facts: "Informacje", factPages: "Strony", factPrice: "Cena", onSale: "W sprzedaży od",
  moreFrom: "Więcej od {name}", sinceYear: "Od {n}", issueCount: "Zeszytów: {n}", weekOf: "Tydzień od {date}", earlier: "Wcześniej", later: "Później",
  tabAll: "Wszystko", appearances: "Występów: {n}", anyPublisher: "Wszyscy wydawcy", noPages: "Ten zeszyt nie ma jeszcze stron do czytania.",
  pageOf: "Strona {n} z {total}", prevPage: "Poprzednia strona", nextPage: "Następna strona", doublePage: "Rozkładówka", singlePage: "Pojedyncza strona",
  closeReader: "Zamknij czytnik", prevIssue: "Poprzedni zeszyt", nextIssue: "Następny zeszyt", noIssues: "Dla tej serii nie wypisano jeszcze zeszytów.",
  noCharacters: "Żadna postać nie ma takiego imienia.", resultsCount: "Wyników: {n}", tagline: "Komiksy, serie i postacie", skipToContent: "Przejdź do treści",
  recentlyOpened: "Ostatnio otwarte", clearAll: "Wyczyść wszystko", removeItem: "Usuń", justReleased: "Świeżo wydane",
  menuNewDesc: "Najnowsze zeszyty, tydzień po tygodniu.", menuSeriesDesc: "Wszystkie serie od A do Z.",
  menuCharactersDesc: "Bohaterowie, złoczyńcy i wszyscy pomiędzy.", menuPublishersDesc: "Domy stojące za komiksami.",
  reader: "Czytnik", browse: "Przeglądaj", backToSeries: "Wróć do serii", roleWriter: "Scenarzysta", rolePenciler: "Rysownik", roleInker: "Tuszer",
  roleColorist: "Kolorysta", roleLetterer: "Liternik", roleEditor: "Redaktor", roleCover: "Autor okładki", roleArtist: "Artysta",
  roleCreator: "Twórca", roleOther: "Inne", retryNow: "Spróbuj ponownie", emptyHistory: "Tutaj pojawią się otwarte przez Ciebie zeszyty.", catalogNote: "Dane: Comic Vine i Metron",
};

const tr: MyWords = {
  newComics: "Yeni çizgi romanlar", series: "Seriler", allSeries: "Tüm seriler", publishers: "Yayıncılar",
  publisher: "Yayıncı", issue: "Sayı", issues: "Sayılar", issueNo: "Sayı {n}", seeAll: "Tümünü gör", featuredSeries: "Öne çıkan seriler",
  readNow: "Şimdi oku", newestFirst: "Önce en yeni", oldestFirst: "Önce en eski", sortNameZA: "Ad Z-A", sortOldestAdded: "En eski eklenen",
  creators: "Yaratıcılar", credits: "Emektarlar", storyArc: "Hikâye yayı", facts: "Bilgiler", factPages: "Sayfa", factPrice: "Fiyat", onSale: "Satış tarihi",
  moreFrom: "{name} yayıncısından daha fazlası", sinceYear: "{n} yılından beri", issueCount: "{n} sayı", weekOf: "{date} haftası", earlier: "Daha eski", later: "Daha yeni",
  tabAll: "Tümü", appearances: "{n} görünüm", anyPublisher: "Tüm yayıncılar", noPages: "Bu sayıda henüz okunacak sayfa yok.",
  pageOf: "Sayfa {n} / {total}", prevPage: "Önceki sayfa", nextPage: "Sonraki sayfa", doublePage: "Çift sayfa", singlePage: "Tek sayfa",
  closeReader: "Okuyucuyu kapat", prevIssue: "Önceki sayı", nextIssue: "Sonraki sayı", noIssues: "Bu seri için henüz sayı listelenmedi.",
  noCharacters: "Bu adda bir karakter yok.", resultsCount: "{n} sonuç", tagline: "Çizgi romanlar, seriler ve karakterler", skipToContent: "İçeriğe geç",
  recentlyOpened: "Son açılanlar", clearAll: "Tümünü temizle", removeItem: "Kaldır", justReleased: "Yeni çıktı",
  menuNewDesc: "En yeni sayılar, hafta hafta.", menuSeriesDesc: "Tüm seriler, A'dan Z'ye.",
  menuCharactersDesc: "Kahramanlar, kötüler ve aradaki herkes.", menuPublishersDesc: "Kitapların arkasındaki yayınevleri.",
  reader: "Okuyucu", browse: "Göz at", backToSeries: "Seriye dön", roleWriter: "Yazar", rolePenciler: "Çizer", roleInker: "Mürekkepleyici",
  roleColorist: "Renklendirici", roleLetterer: "Yazı çizeri", roleEditor: "Editör", roleCover: "Kapak sanatçısı", roleArtist: "Sanatçı",
  roleCreator: "Yaratıcı", roleOther: "Diğer", retryNow: "Tekrar dene", emptyHistory: "Açtığınız sayılar burada görünür.", catalogNote: "Veri: Comic Vine ve Metron",
};

const words: Record<Language, MyWords> = { en, fr, ar, de, nl, sv, da, nb, fi, es, pt, it, ru, pl, tr };

/** The words of one language; English if the language is unknown. */
export const myWords = (language: string): MyWords => words[language as Language] ?? en;

/** Put values in {n}, {name}, {date} and {total}. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));

/** The word of a credit role from Comic Vine ("writer", "penciler"...). Unknown roles stay as the catalog gives them. */
export function roleWord(w: MyWords, role: string): string {
  const map: Record<string, string> = {
    writer: w.roleWriter, penciler: w.rolePenciler, penciller: w.rolePenciler, inker: w.roleInker, colorist: w.roleColorist,
    letterer: w.roleLetterer, editor: w.roleEditor, cover: w.roleCover, artist: w.roleArtist, creator: w.roleCreator, other: w.roleOther,
  };
  return map[role.trim().toLowerCase()] ?? role.trim();
}
