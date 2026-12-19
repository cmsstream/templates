// The words of this template that kit/text.ts does not have. Same 15 languages; TypeScript finds a missing key.
const en = {
  filmOfTheDay: "Film of the day", nowShowing: "Now showing", byDecade: "By decade", byCountry: "By country",
  films: "Films", series: "Series", stillsView: "Stills", indexView: "Index", director: "Director", writer: "Writer",
  createdBy: "Created by", countryWord: "Country", length: "Length", ratings: "Ratings", cast: "Cast", stills: "Stills",
  youMayAlsoSee: "You may also see", min: "min", sortTrending: "trending", sortPopular: "popularity", sortScore: "score",
  sortNewest: "newest first", sortOldest: "oldest first", sortAz: "title A to Z", sortVotes: "most votes",
  sFrom: "from", sIn: "in the", sSorted: "sorted by", anyCountry: "any country", anyDecade: "any decade", anyGenre: "any genre",
  decadeFmt: "{d}s", noSource: "There is no video source for this title yet.", backToTitle: "Back to the title page",
  titleCol: "Title", dateCol: "Date", pageN: "Page {n}", noMatch: "Nothing matches these words. Loosen one of the filters.",
  clearAll: "Clear all", openStill: "Open still", view: "View", seasonsWord: "Seasons", genreWord: "Genre",
};
export type MyWords = typeof en;
const fr: MyWords = {
  filmOfTheDay: "Film du jour", nowShowing: "À l'affiche", byDecade: "Par décennie", byCountry: "Par pays",
  films: "Films", series: "Séries", stillsView: "Images", indexView: "Index", director: "Réalisation", writer: "Scénario",
  createdBy: "Créé par", countryWord: "Pays", length: "Durée", ratings: "Notes", cast: "Distribution", stills: "Images",
  youMayAlsoSee: "À voir aussi", min: "min", sortTrending: "tendance", sortPopular: "popularité", sortScore: "note",
  sortNewest: "les plus récents", sortOldest: "les plus anciens", sortAz: "titre de A à Z", sortVotes: "le plus de votes",
  sFrom: "de", sIn: "dans les", sSorted: "triés par", anyCountry: "tous pays", anyDecade: "toutes décennies", anyGenre: "tous genres",
  decadeFmt: "années {d}", noSource: "Ce titre n'a pas encore de source vidéo.", backToTitle: "Retour à la fiche",
  titleCol: "Titre", dateCol: "Date", pageN: "Page {n}", noMatch: "Rien ne correspond. Assouplissez un des filtres.",
  clearAll: "Tout effacer", openStill: "Ouvrir l'image", view: "Vue", seasonsWord: "Saisons", genreWord: "Genre",
};
const ar: MyWords = {
  filmOfTheDay: "فيلم اليوم", nowShowing: "يُعرض الآن", byDecade: "حسب العقد", byCountry: "حسب البلد",
  films: "أفلام", series: "مسلسلات", stillsView: "لقطات", indexView: "فهرس", director: "إخراج", writer: "كتابة",
  createdBy: "من ابتكار", countryWord: "البلد", length: "المدة", ratings: "التقييمات", cast: "طاقم التمثيل", stills: "لقطات",
  youMayAlsoSee: "قد تشاهد أيضًا", min: "د", sortTrending: "الرائج", sortPopular: "الشعبية", sortScore: "التقييم",
  sortNewest: "الأحدث أولًا", sortOldest: "الأقدم أولًا", sortAz: "العنوان أ إلى ي", sortVotes: "الأكثر تصويتًا",
  sFrom: "من", sIn: "في", sSorted: "مرتبة حسب", anyCountry: "أي بلد", anyDecade: "أي عقد", anyGenre: "أي تصنيف",
  decadeFmt: "عقد {d}", noSource: "لا يوجد مصدر فيديو لهذا العنوان بعد.", backToTitle: "العودة إلى صفحة العنوان",
  titleCol: "العنوان", dateCol: "التاريخ", pageN: "الصفحة {n}", noMatch: "لا شيء يطابق هذه الكلمات. خفّف أحد المرشحات.",
  clearAll: "مسح الكل", openStill: "فتح اللقطة", view: "العرض", seasonsWord: "المواسم", genreWord: "التصنيف",
};
const de: MyWords = {
  filmOfTheDay: "Film des Tages", nowShowing: "Jetzt im Programm", byDecade: "Nach Jahrzehnt", byCountry: "Nach Land",
  films: "Filme", series: "Serien", stillsView: "Standbilder", indexView: "Index", director: "Regie", writer: "Drehbuch",
  createdBy: "Idee von", countryWord: "Land", length: "Länge", ratings: "Bewertungen", cast: "Besetzung", stills: "Standbilder",
  youMayAlsoSee: "Das könnte Sie auch interessieren", min: "Min.", sortTrending: "Trend", sortPopular: "Beliebtheit", sortScore: "Bewertung",
  sortNewest: "neueste zuerst", sortOldest: "älteste zuerst", sortAz: "Titel A bis Z", sortVotes: "meiste Stimmen",
  sFrom: "aus", sIn: "in den", sSorted: "sortiert nach", anyCountry: "jedem Land", anyDecade: "jedem Jahrzehnt", anyGenre: "jedes Genre",
  decadeFmt: "{d}er", noSource: "Für diesen Titel gibt es noch keine Videoquelle.", backToTitle: "Zurück zur Titelseite",
  titleCol: "Titel", dateCol: "Datum", pageN: "Seite {n}", noMatch: "Nichts passt zu diesen Angaben. Lockern Sie einen Filter.",
  clearAll: "Alles löschen", openStill: "Standbild öffnen", view: "Ansicht", seasonsWord: "Staffeln", genreWord: "Genre",
};
const nl: MyWords = {
  filmOfTheDay: "Film van de dag", nowShowing: "Nu te zien", byDecade: "Per decennium", byCountry: "Per land",
  films: "Films", series: "Series", stillsView: "Stills", indexView: "Index", director: "Regie", writer: "Scenario",
  createdBy: "Gemaakt door", countryWord: "Land", length: "Lengte", ratings: "Beoordelingen", cast: "Rolverdeling", stills: "Stills",
  youMayAlsoSee: "Misschien ook interessant", min: "min", sortTrending: "trending", sortPopular: "populariteit", sortScore: "score",
  sortNewest: "nieuwste eerst", sortOldest: "oudste eerst", sortAz: "titel A tot Z", sortVotes: "meeste stemmen",
  sFrom: "uit", sIn: "in de", sSorted: "gesorteerd op", anyCountry: "elk land", anyDecade: "elk decennium", anyGenre: "elk genre",
  decadeFmt: "jaren {d}", noSource: "Deze titel heeft nog geen videobron.", backToTitle: "Terug naar de titelpagina",
  titleCol: "Titel", dateCol: "Datum", pageN: "Pagina {n}", noMatch: "Niets komt overeen. Maak een filter ruimer.",
  clearAll: "Alles wissen", openStill: "Still openen", view: "Weergave", seasonsWord: "Seizoenen", genreWord: "Genre",
};
const sv: MyWords = {
  filmOfTheDay: "Dagens film", nowShowing: "På bio nu", byDecade: "Efter årtionde", byCountry: "Efter land",
  films: "Filmer", series: "Serier", stillsView: "Stillbilder", indexView: "Register", director: "Regi", writer: "Manus",
  createdBy: "Skapad av", countryWord: "Land", length: "Längd", ratings: "Betyg", cast: "Rollista", stills: "Stillbilder",
  youMayAlsoSee: "Du kanske också vill se", min: "min", sortTrending: "trendande", sortPopular: "popularitet", sortScore: "betyg",
  sortNewest: "nyaste först", sortOldest: "äldsta först", sortAz: "titel A till Ö", sortVotes: "flest röster",
  sFrom: "från", sIn: "på", sSorted: "sorterade efter", anyCountry: "alla länder", anyDecade: "alla årtionden", anyGenre: "alla genrer",
  decadeFmt: "{d}-talet", noSource: "Den här titeln har ännu ingen videokälla.", backToTitle: "Tillbaka till titelsidan",
  titleCol: "Titel", dateCol: "Datum", pageN: "Sida {n}", noMatch: "Inget matchar. Lätta på ett filter.",
  clearAll: "Rensa allt", openStill: "Öppna stillbild", view: "Vy", seasonsWord: "Säsonger", genreWord: "Genre",
};
const da: MyWords = {
  filmOfTheDay: "Dagens film", nowShowing: "I biografen nu", byDecade: "Efter årti", byCountry: "Efter land",
  films: "Film", series: "Serier", stillsView: "Stillbilleder", indexView: "Register", director: "Instruktion", writer: "Manuskript",
  createdBy: "Skabt af", countryWord: "Land", length: "Længde", ratings: "Vurderinger", cast: "Medvirkende", stills: "Stillbilleder",
  youMayAlsoSee: "Du vil måske også se", min: "min", sortTrending: "trender", sortPopular: "popularitet", sortScore: "vurdering",
  sortNewest: "nyeste først", sortOldest: "ældste først", sortAz: "titel A til Å", sortVotes: "flest stemmer",
  sFrom: "fra", sIn: "i", sSorted: "sorteret efter", anyCountry: "alle lande", anyDecade: "alle årtier", anyGenre: "alle genrer",
  decadeFmt: "{d}'erne", noSource: "Denne titel har endnu ingen videokilde.", backToTitle: "Tilbage til titelsiden",
  titleCol: "Titel", dateCol: "Dato", pageN: "Side {n}", noMatch: "Intet passer. Løsn et af filtrene.",
  clearAll: "Ryd alt", openStill: "Åbn stillbillede", view: "Visning", seasonsWord: "Sæsoner", genreWord: "Genre",
};
const nb: MyWords = {
  filmOfTheDay: "Dagens film", nowShowing: "På kino nå", byDecade: "Etter tiår", byCountry: "Etter land",
  films: "Filmer", series: "Serier", stillsView: "Stillbilder", indexView: "Register", director: "Regi", writer: "Manus",
  createdBy: "Skapt av", countryWord: "Land", length: "Lengde", ratings: "Vurderinger", cast: "Rolleliste", stills: "Stillbilder",
  youMayAlsoSee: "Du vil kanskje også se", min: "min", sortTrending: "trender", sortPopular: "popularitet", sortScore: "vurdering",
  sortNewest: "nyeste først", sortOldest: "eldste først", sortAz: "tittel A til Å", sortVotes: "flest stemmer",
  sFrom: "fra", sIn: "i", sSorted: "sortert etter", anyCountry: "alle land", anyDecade: "alle tiår", anyGenre: "alle sjangre",
  decadeFmt: "{d}-årene", noSource: "Denne tittelen har ingen videokilde ennå.", backToTitle: "Tilbake til tittelsiden",
  titleCol: "Tittel", dateCol: "Dato", pageN: "Side {n}", noMatch: "Ingenting passer. Løsne et av filtrene.",
  clearAll: "Fjern alt", openStill: "Åpne stillbilde", view: "Visning", seasonsWord: "Sesonger", genreWord: "Sjanger",
};
const fi: MyWords = {
  filmOfTheDay: "Päivän elokuva", nowShowing: "Nyt ohjelmistossa", byDecade: "Vuosikymmenen mukaan", byCountry: "Maan mukaan",
  films: "Elokuvat", series: "Sarjat", stillsView: "Still-kuvat", indexView: "Hakemisto", director: "Ohjaus", writer: "Käsikirjoitus",
  createdBy: "Luonut", countryWord: "Maa", length: "Kesto", ratings: "Arvosanat", cast: "Näyttelijät", stills: "Still-kuvat",
  youMayAlsoSee: "Saatat haluta nähdä myös", min: "min", sortTrending: "nousussa", sortPopular: "suosio", sortScore: "arvosana",
  sortNewest: "uusimmat ensin", sortOldest: "vanhimmat ensin", sortAz: "nimi A–Ö", sortVotes: "eniten ääniä",
  sFrom: "maasta", sIn: "vuosikymmeneltä", sSorted: "järjestys:", anyCountry: "mikä tahansa", anyDecade: "mikä tahansa", anyGenre: "mikä tahansa genre",
  decadeFmt: "{d}-luku", noSource: "Tällä nimikkeellä ei ole vielä videolähdettä.", backToTitle: "Takaisin nimikkeen sivulle",
  titleCol: "Nimi", dateCol: "Päivä", pageN: "Sivu {n}", noMatch: "Mikään ei vastaa hakua. Löysennä yhtä suodatinta.",
  clearAll: "Tyhjennä kaikki", openStill: "Avaa still-kuva", view: "Näkymä", seasonsWord: "Kaudet", genreWord: "Genre",
};
const es: MyWords = {
  filmOfTheDay: "Película del día", nowShowing: "En cartel", byDecade: "Por década", byCountry: "Por país",
  films: "Películas", series: "Series", stillsView: "Fotogramas", indexView: "Índice", director: "Dirección", writer: "Guion",
  createdBy: "Creada por", countryWord: "País", length: "Duración", ratings: "Valoraciones", cast: "Reparto", stills: "Fotogramas",
  youMayAlsoSee: "También podría interesarte", min: "min", sortTrending: "tendencia", sortPopular: "popularidad", sortScore: "puntuación",
  sortNewest: "más recientes primero", sortOldest: "más antiguas primero", sortAz: "título de la A a la Z", sortVotes: "más votos",
  sFrom: "de", sIn: "en los", sSorted: "ordenadas por", anyCountry: "cualquier país", anyDecade: "cualquier década", anyGenre: "cualquier género",
  decadeFmt: "años {d}", noSource: "Este título aún no tiene fuente de vídeo.", backToTitle: "Volver a la ficha",
  titleCol: "Título", dateCol: "Fecha", pageN: "Página {n}", noMatch: "Nada coincide. Relaja uno de los filtros.",
  clearAll: "Borrar todo", openStill: "Abrir fotograma", view: "Vista", seasonsWord: "Temporadas", genreWord: "Género",
};
const pt: MyWords = {
  filmOfTheDay: "Filme do dia", nowShowing: "Em cartaz", byDecade: "Por década", byCountry: "Por país",
  films: "Filmes", series: "Séries", stillsView: "Fotogramas", indexView: "Índice", director: "Direção", writer: "Roteiro",
  createdBy: "Criada por", countryWord: "País", length: "Duração", ratings: "Avaliações", cast: "Elenco", stills: "Fotogramas",
  youMayAlsoSee: "Você também pode ver", min: "min", sortTrending: "tendência", sortPopular: "popularidade", sortScore: "nota",
  sortNewest: "mais recentes primeiro", sortOldest: "mais antigos primeiro", sortAz: "título de A a Z", sortVotes: "mais votos",
  sFrom: "de", sIn: "nos", sSorted: "ordenados por", anyCountry: "qualquer país", anyDecade: "qualquer década", anyGenre: "qualquer gênero",
  decadeFmt: "anos {d}", noSource: "Este título ainda não tem fonte de vídeo.", backToTitle: "Voltar à página do título",
  titleCol: "Título", dateCol: "Data", pageN: "Página {n}", noMatch: "Nada corresponde. Afrouxe um dos filtros.",
  clearAll: "Limpar tudo", openStill: "Abrir fotograma", view: "Vista", seasonsWord: "Temporadas", genreWord: "Gênero",
};
const it: MyWords = {
  filmOfTheDay: "Film del giorno", nowShowing: "Ora in sala", byDecade: "Per decennio", byCountry: "Per paese",
  films: "Film", series: "Serie", stillsView: "Fotogrammi", indexView: "Indice", director: "Regia", writer: "Sceneggiatura",
  createdBy: "Creata da", countryWord: "Paese", length: "Durata", ratings: "Valutazioni", cast: "Cast", stills: "Fotogrammi",
  youMayAlsoSee: "Potrebbe interessarti anche", min: "min", sortTrending: "tendenza", sortPopular: "popolarità", sortScore: "voto",
  sortNewest: "più recenti prima", sortOldest: "più vecchi prima", sortAz: "titolo dalla A alla Z", sortVotes: "più voti",
  sFrom: "da", sIn: "negli", sSorted: "ordinati per", anyCountry: "ogni paese", anyDecade: "ogni decennio", anyGenre: "ogni genere",
  decadeFmt: "anni {d}", noSource: "Questo titolo non ha ancora una fonte video.", backToTitle: "Torna alla scheda",
  titleCol: "Titolo", dateCol: "Data", pageN: "Pagina {n}", noMatch: "Nulla corrisponde. Allenta uno dei filtri.",
  clearAll: "Cancella tutto", openStill: "Apri fotogramma", view: "Vista", seasonsWord: "Stagioni", genreWord: "Genere",
};
const ru: MyWords = {
  filmOfTheDay: "Фильм дня", nowShowing: "Сейчас в показе", byDecade: "По десятилетиям", byCountry: "По странам",
  films: "Фильмы", series: "Сериалы", stillsView: "Кадры", indexView: "Указатель", director: "Режиссёр", writer: "Сценарий",
  createdBy: "Создатель", countryWord: "Страна", length: "Длительность", ratings: "Оценки", cast: "В ролях", stills: "Кадры",
  youMayAlsoSee: "Вам также может понравиться", min: "мин", sortTrending: "в тренде", sortPopular: "популярности", sortScore: "оценке",
  sortNewest: "сначала новые", sortOldest: "сначала старые", sortAz: "названию А–Я", sortVotes: "числу голосов",
  sFrom: "из", sIn: "в", sSorted: "по", anyCountry: "любой страны", anyDecade: "любом десятилетии", anyGenre: "любой жанр",
  decadeFmt: "{d}-е", noSource: "У этого названия пока нет источника видео.", backToTitle: "Назад на страницу названия",
  titleCol: "Название", dateCol: "Дата", pageN: "Страница {n}", noMatch: "Ничего не найдено. Ослабьте один из фильтров.",
  clearAll: "Очистить всё", openStill: "Открыть кадр", view: "Вид", seasonsWord: "Сезоны", genreWord: "Жанр",
};
const pl: MyWords = {
  filmOfTheDay: "Film dnia", nowShowing: "Teraz w programie", byDecade: "Według dekad", byCountry: "Według krajów",
  films: "Filmy", series: "Seriale", stillsView: "Kadry", indexView: "Indeks", director: "Reżyseria", writer: "Scenariusz",
  createdBy: "Twórca", countryWord: "Kraj", length: "Czas trwania", ratings: "Oceny", cast: "Obsada", stills: "Kadry",
  youMayAlsoSee: "Może zainteresuje Cię także", min: "min", sortTrending: "na czasie", sortPopular: "popularności", sortScore: "ocenie",
  sortNewest: "najnowsze najpierw", sortOldest: "najstarsze najpierw", sortAz: "tytule A–Z", sortVotes: "liczbie głosów",
  sFrom: "z", sIn: "w", sSorted: "sortowane wg", anyCountry: "dowolnego kraju", anyDecade: "dowolnej dekadzie", anyGenre: "dowolny gatunek",
  decadeFmt: "lata {d}", noSource: "Ten tytuł nie ma jeszcze źródła wideo.", backToTitle: "Wróć do strony tytułu",
  titleCol: "Tytuł", dateCol: "Data", pageN: "Strona {n}", noMatch: "Nic nie pasuje. Poluzuj jeden z filtrów.",
  clearAll: "Wyczyść wszystko", openStill: "Otwórz kadr", view: "Widok", seasonsWord: "Sezony", genreWord: "Gatunek",
};
const tr: MyWords = {
  filmOfTheDay: "Günün filmi", nowShowing: "Şimdi gösterimde", byDecade: "On yıla göre", byCountry: "Ülkeye göre",
  films: "Filmler", series: "Diziler", stillsView: "Kareler", indexView: "Dizin", director: "Yönetmen", writer: "Senaryo",
  createdBy: "Yaratan", countryWord: "Ülke", length: "Süre", ratings: "Puanlar", cast: "Oyuncular", stills: "Kareler",
  youMayAlsoSee: "Bunları da görmek isteyebilirsiniz", min: "dk", sortTrending: "yükselenler", sortPopular: "popülerlik", sortScore: "puan",
  sortNewest: "önce en yeni", sortOldest: "önce en eski", sortAz: "başlık A–Z", sortVotes: "en çok oy",
  sFrom: "ülkesinden", sIn: "dönemindeki", sSorted: "sıralama:", anyCountry: "herhangi bir ülke", anyDecade: "herhangi bir on yıl", anyGenre: "herhangi bir tür",
  decadeFmt: "{d}'ler", noSource: "Bu yapımın henüz bir video kaynağı yok.", backToTitle: "Yapım sayfasına dön",
  titleCol: "Başlık", dateCol: "Tarih", pageN: "Sayfa {n}", noMatch: "Hiçbir şey uymuyor. Filtrelerden birini gevşetin.",
  clearAll: "Tümünü temizle", openStill: "Kareyi aç", view: "Görünüm", seasonsWord: "Sezonlar", genreWord: "Tür",
};
export type Language = "en" | "fr" | "ar" | "de" | "nl" | "sv" | "da" | "nb" | "fi" | "es" | "pt" | "it" | "ru" | "pl" | "tr";
const words: Record<Language, MyWords> = { en, fr, ar, de, nl, sv, da, nb, fi, es, pt, it, ru, pl, tr };
export const myWords = (language: string): MyWords => words[language as Language] ?? en;
