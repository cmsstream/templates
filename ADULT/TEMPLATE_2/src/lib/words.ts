// Words of this template that kit/text.ts does not have, in the 15 languages. Genres and tags stay as the catalog gives them.
const en = {
  tags: "Tags", allTags: "All tags", popularTags: "Popular tags", channels: "Channels", channel: "Channel", performers: "Performers",
  performer: "Performer", sortNewest: "Newest", sortAdded: "Recently added", sortUpdated: "Recently updated", sortLongest: "Longest",
  sortShortest: "Shortest", sortOldest: "Oldest", sortRelevant: "Most relevant", anyYear: "Any year", anyTag: "Any tag",
  anyChannel: "Any channel", relatedSearches: "Related searches", relatedVideos: "Related videos", copyLink: "Copy link",
  copied: "Link copied", min: "min", hourShort: "h", page: "Page", pages: "Pages", all: "All", more: "More", less: "Less",
  history: "History", clear: "Clear", remove: "Remove", noSource: "This video has no source yet.", playerStage: "Video player",
  released: "Released", duration: "Duration", videos: "videos", noResultsHelp: "Try fewer filters or a shorter word.",
  adultsOnly: "Adults only (18+)", letters: "Letters", openMenu: "Open menu", mainMenu: "Main menu", skipToContent: "Skip to content",
  emptyHistory: "Nothing opened yet.", sortBy: "Sort by", tagGroupOther: "Other", filterLine: "Filters",
};
type W = typeof en;
const fr: W = {
  tags: "Tags", allTags: "Tous les tags", popularTags: "Tags populaires", channels: "Chaînes", channel: "Chaîne", performers: "Interprètes",
  performer: "Interprète", sortNewest: "Plus récentes", sortAdded: "Ajoutées récemment", sortUpdated: "Mises à jour récemment", sortLongest: "Plus longues",
  sortShortest: "Plus courtes", sortOldest: "Plus anciennes", sortRelevant: "Plus pertinentes", anyYear: "Toute année", anyTag: "Tout tag",
  anyChannel: "Toute chaîne", relatedSearches: "Recherches associées", relatedVideos: "Vidéos associées", copyLink: "Copier le lien",
  copied: "Lien copié", min: "min", hourShort: "h", page: "Page", pages: "Pages", all: "Tout", more: "Plus", less: "Moins",
  history: "Historique", clear: "Vider", remove: "Retirer", noSource: "Cette vidéo n'a pas encore de source.", playerStage: "Lecteur vidéo",
  released: "Publiée", duration: "Durée", videos: "vidéos", noResultsHelp: "Essayez moins de filtres ou un mot plus court.",
  adultsOnly: "Réservé aux adultes (18+)", letters: "Lettres", openMenu: "Ouvrir le menu", mainMenu: "Menu principal", skipToContent: "Aller au contenu",
  emptyHistory: "Rien d'ouvert pour l'instant.", sortBy: "Trier par", tagGroupOther: "Autres", filterLine: "Filtres",
};
const ar: W = {
  tags: "الوسوم", allTags: "كل الوسوم", popularTags: "وسوم شائعة", channels: "القنوات", channel: "القناة", performers: "المؤدّون",
  performer: "المؤدّي", sortNewest: "الأحدث", sortAdded: "أضيف مؤخرًا", sortUpdated: "حُدّث مؤخرًا", sortLongest: "الأطول",
  sortShortest: "الأقصر", sortOldest: "الأقدم", sortRelevant: "الأكثر صلة", anyYear: "أي سنة", anyTag: "أي وسم",
  anyChannel: "أي قناة", relatedSearches: "عمليات بحث ذات صلة", relatedVideos: "فيديوهات ذات صلة", copyLink: "نسخ الرابط",
  copied: "تم نسخ الرابط", min: "د", hourShort: "س", page: "صفحة", pages: "الصفحات", all: "الكل", more: "المزيد", less: "أقل",
  history: "السجل", clear: "مسح", remove: "إزالة", noSource: "هذا الفيديو بلا مصدر بعد.", playerStage: "مشغّل الفيديو",
  released: "تاريخ النشر", duration: "المدة", videos: "فيديو", noResultsHelp: "جرّب مرشحات أقل أو كلمة أقصر.",
  adultsOnly: "للبالغين فقط (+18)", letters: "الحروف", openMenu: "فتح القائمة", mainMenu: "القائمة الرئيسية", skipToContent: "انتقل إلى المحتوى",
  emptyHistory: "لم يُفتح شيء بعد.", sortBy: "ترتيب حسب", tagGroupOther: "أخرى", filterLine: "المرشحات",
};
const de: W = {
  tags: "Tags", allTags: "Alle Tags", popularTags: "Beliebte Tags", channels: "Kanäle", channel: "Kanal", performers: "Darsteller",
  performer: "Darsteller", sortNewest: "Neueste", sortAdded: "Zuletzt hinzugefügt", sortUpdated: "Zuletzt aktualisiert", sortLongest: "Längste",
  sortShortest: "Kürzeste", sortOldest: "Älteste", sortRelevant: "Relevanteste", anyYear: "Jedes Jahr", anyTag: "Jeder Tag",
  anyChannel: "Jeder Kanal", relatedSearches: "Ähnliche Suchen", relatedVideos: "Ähnliche Videos", copyLink: "Link kopieren",
  copied: "Link kopiert", min: "Min.", hourShort: "Std.", page: "Seite", pages: "Seiten", all: "Alle", more: "Mehr", less: "Weniger",
  history: "Verlauf", clear: "Leeren", remove: "Entfernen", noSource: "Dieses Video hat noch keine Quelle.", playerStage: "Videoplayer",
  released: "Veröffentlicht", duration: "Dauer", videos: "Videos", noResultsHelp: "Versuchen Sie weniger Filter oder ein kürzeres Wort.",
  adultsOnly: "Nur für Erwachsene (18+)", letters: "Buchstaben", openMenu: "Menü öffnen", mainMenu: "Hauptmenü", skipToContent: "Zum Inhalt springen",
  emptyHistory: "Noch nichts geöffnet.", sortBy: "Sortieren nach", tagGroupOther: "Sonstige", filterLine: "Filter",
};
const nl: W = {
  tags: "Tags", allTags: "Alle tags", popularTags: "Populaire tags", channels: "Kanalen", channel: "Kanaal", performers: "Artiesten",
  performer: "Artiest", sortNewest: "Nieuwste", sortAdded: "Recent toegevoegd", sortUpdated: "Recent bijgewerkt", sortLongest: "Langste",
  sortShortest: "Kortste", sortOldest: "Oudste", sortRelevant: "Meest relevant", anyYear: "Elk jaar", anyTag: "Elke tag",
  anyChannel: "Elk kanaal", relatedSearches: "Gerelateerde zoekopdrachten", relatedVideos: "Gerelateerde video's", copyLink: "Link kopiëren",
  copied: "Link gekopieerd", min: "min", hourShort: "u", page: "Pagina", pages: "Pagina's", all: "Alle", more: "Meer", less: "Minder",
  history: "Geschiedenis", clear: "Wissen", remove: "Verwijderen", noSource: "Deze video heeft nog geen bron.", playerStage: "Videospeler",
  released: "Uitgebracht", duration: "Duur", videos: "video's", noResultsHelp: "Probeer minder filters of een korter woord.",
  adultsOnly: "Alleen voor volwassenen (18+)", letters: "Letters", openMenu: "Menu openen", mainMenu: "Hoofdmenu", skipToContent: "Naar de inhoud",
  emptyHistory: "Nog niets geopend.", sortBy: "Sorteren op", tagGroupOther: "Overig", filterLine: "Filters",
};
const sv: W = {
  tags: "Taggar", allTags: "Alla taggar", popularTags: "Populära taggar", channels: "Kanaler", channel: "Kanal", performers: "Medverkande",
  performer: "Medverkande", sortNewest: "Nyaste", sortAdded: "Nyligen tillagda", sortUpdated: "Nyligen uppdaterade", sortLongest: "Längsta",
  sortShortest: "Kortaste", sortOldest: "Äldsta", sortRelevant: "Mest relevanta", anyYear: "Alla år", anyTag: "Alla taggar",
  anyChannel: "Alla kanaler", relatedSearches: "Relaterade sökningar", relatedVideos: "Relaterade videor", copyLink: "Kopiera länk",
  copied: "Länken kopierad", min: "min", hourShort: "tim", page: "Sida", pages: "Sidor", all: "Alla", more: "Mer", less: "Mindre",
  history: "Historik", clear: "Rensa", remove: "Ta bort", noSource: "Den här videon har ingen källa än.", playerStage: "Videospelare",
  released: "Utgiven", duration: "Längd", videos: "videor", noResultsHelp: "Prova färre filter eller ett kortare ord.",
  adultsOnly: "Endast för vuxna (18+)", letters: "Bokstäver", openMenu: "Öppna menyn", mainMenu: "Huvudmeny", skipToContent: "Hoppa till innehållet",
  emptyHistory: "Inget öppnat än.", sortBy: "Sortera efter", tagGroupOther: "Övrigt", filterLine: "Filter",
};
const da: W = {
  tags: "Tags", allTags: "Alle tags", popularTags: "Populære tags", channels: "Kanaler", channel: "Kanal", performers: "Medvirkende",
  performer: "Medvirkende", sortNewest: "Nyeste", sortAdded: "Senest tilføjet", sortUpdated: "Senest opdateret", sortLongest: "Længste",
  sortShortest: "Korteste", sortOldest: "Ældste", sortRelevant: "Mest relevante", anyYear: "Alle år", anyTag: "Alle tags",
  anyChannel: "Alle kanaler", relatedSearches: "Relaterede søgninger", relatedVideos: "Relaterede videoer", copyLink: "Kopiér link",
  copied: "Link kopieret", min: "min", hourShort: "t", page: "Side", pages: "Sider", all: "Alle", more: "Mere", less: "Mindre",
  history: "Historik", clear: "Ryd", remove: "Fjern", noSource: "Denne video har endnu ingen kilde.", playerStage: "Videoafspiller",
  released: "Udgivet", duration: "Varighed", videos: "videoer", noResultsHelp: "Prøv færre filtre eller et kortere ord.",
  adultsOnly: "Kun for voksne (18+)", letters: "Bogstaver", openMenu: "Åbn menu", mainMenu: "Hovedmenu", skipToContent: "Gå til indhold",
  emptyHistory: "Intet åbnet endnu.", sortBy: "Sortér efter", tagGroupOther: "Andet", filterLine: "Filtre",
};
const nb: W = {
  tags: "Tagger", allTags: "Alle tagger", popularTags: "Populære tagger", channels: "Kanaler", channel: "Kanal", performers: "Medvirkende",
  performer: "Medvirkende", sortNewest: "Nyeste", sortAdded: "Nylig lagt til", sortUpdated: "Nylig oppdatert", sortLongest: "Lengste",
  sortShortest: "Korteste", sortOldest: "Eldste", sortRelevant: "Mest relevante", anyYear: "Alle år", anyTag: "Alle tagger",
  anyChannel: "Alle kanaler", relatedSearches: "Relaterte søk", relatedVideos: "Relaterte videoer", copyLink: "Kopier lenke",
  copied: "Lenken er kopiert", min: "min", hourShort: "t", page: "Side", pages: "Sider", all: "Alle", more: "Mer", less: "Mindre",
  history: "Historikk", clear: "Tøm", remove: "Fjern", noSource: "Denne videoen har ingen kilde ennå.", playerStage: "Videospiller",
  released: "Utgitt", duration: "Varighet", videos: "videoer", noResultsHelp: "Prøv færre filtre eller et kortere ord.",
  adultsOnly: "Kun for voksne (18+)", letters: "Bokstaver", openMenu: "Åpne menyen", mainMenu: "Hovedmeny", skipToContent: "Gå til innholdet",
  emptyHistory: "Ingenting åpnet ennå.", sortBy: "Sorter etter", tagGroupOther: "Annet", filterLine: "Filtre",
};
const fi: W = {
  tags: "Tunnisteet", allTags: "Kaikki tunnisteet", popularTags: "Suositut tunnisteet", channels: "Kanavat", channel: "Kanava", performers: "Esiintyjät",
  performer: "Esiintyjä", sortNewest: "Uusimmat", sortAdded: "Viimeksi lisätyt", sortUpdated: "Viimeksi päivitetyt", sortLongest: "Pisimmät",
  sortShortest: "Lyhimmät", sortOldest: "Vanhimmat", sortRelevant: "Osuvimmat", anyYear: "Mikä tahansa vuosi", anyTag: "Mikä tahansa tunniste",
  anyChannel: "Mikä tahansa kanava", relatedSearches: "Liittyvät haut", relatedVideos: "Liittyvät videot", copyLink: "Kopioi linkki",
  copied: "Linkki kopioitu", min: "min", hourShort: "t", page: "Sivu", pages: "Sivut", all: "Kaikki", more: "Lisää", less: "Vähemmän",
  history: "Historia", clear: "Tyhjennä", remove: "Poista", noSource: "Tällä videolla ei ole vielä lähdettä.", playerStage: "Videosoitin",
  released: "Julkaistu", duration: "Kesto", videos: "videota", noResultsHelp: "Kokeile vähemmän suodattimia tai lyhyempää sanaa.",
  adultsOnly: "Vain aikuisille (18+)", letters: "Kirjaimet", openMenu: "Avaa valikko", mainMenu: "Päävalikko", skipToContent: "Siirry sisältöön",
  emptyHistory: "Mitään ei ole avattu vielä.", sortBy: "Järjestä", tagGroupOther: "Muut", filterLine: "Suodattimet",
};
const es: W = {
  tags: "Etiquetas", allTags: "Todas las etiquetas", popularTags: "Etiquetas populares", channels: "Canales", channel: "Canal", performers: "Intérpretes",
  performer: "Intérprete", sortNewest: "Más recientes", sortAdded: "Añadidos recientemente", sortUpdated: "Actualizados recientemente", sortLongest: "Más largos",
  sortShortest: "Más cortos", sortOldest: "Más antiguos", sortRelevant: "Más relevantes", anyYear: "Cualquier año", anyTag: "Cualquier etiqueta",
  anyChannel: "Cualquier canal", relatedSearches: "Búsquedas relacionadas", relatedVideos: "Vídeos relacionados", copyLink: "Copiar enlace",
  copied: "Enlace copiado", min: "min", hourShort: "h", page: "Página", pages: "Páginas", all: "Todo", more: "Más", less: "Menos",
  history: "Historial", clear: "Vaciar", remove: "Quitar", noSource: "Este vídeo aún no tiene fuente.", playerStage: "Reproductor de vídeo",
  released: "Publicado", duration: "Duración", videos: "vídeos", noResultsHelp: "Prueba con menos filtros o una palabra más corta.",
  adultsOnly: "Solo para adultos (18+)", letters: "Letras", openMenu: "Abrir menú", mainMenu: "Menú principal", skipToContent: "Saltar al contenido",
  emptyHistory: "Aún no has abierto nada.", sortBy: "Ordenar por", tagGroupOther: "Otras", filterLine: "Filtros",
};
const pt: W = {
  tags: "Etiquetas", allTags: "Todas as etiquetas", popularTags: "Etiquetas populares", channels: "Canais", channel: "Canal", performers: "Intérpretes",
  performer: "Intérprete", sortNewest: "Mais recentes", sortAdded: "Adicionados recentemente", sortUpdated: "Atualizados recentemente", sortLongest: "Mais longos",
  sortShortest: "Mais curtos", sortOldest: "Mais antigos", sortRelevant: "Mais relevantes", anyYear: "Qualquer ano", anyTag: "Qualquer etiqueta",
  anyChannel: "Qualquer canal", relatedSearches: "Pesquisas relacionadas", relatedVideos: "Vídeos relacionados", copyLink: "Copiar link",
  copied: "Link copiado", min: "min", hourShort: "h", page: "Página", pages: "Páginas", all: "Tudo", more: "Mais", less: "Menos",
  history: "Histórico", clear: "Limpar", remove: "Remover", noSource: "Este vídeo ainda não tem fonte.", playerStage: "Reprodutor de vídeo",
  released: "Publicado", duration: "Duração", videos: "vídeos", noResultsHelp: "Tente menos filtros ou uma palavra mais curta.",
  adultsOnly: "Somente para adultos (18+)", letters: "Letras", openMenu: "Abrir menu", mainMenu: "Menu principal", skipToContent: "Ir para o conteúdo",
  emptyHistory: "Nada aberto ainda.", sortBy: "Ordenar por", tagGroupOther: "Outras", filterLine: "Filtros",
};
const it: W = {
  tags: "Tag", allTags: "Tutti i tag", popularTags: "Tag popolari", channels: "Canali", channel: "Canale", performers: "Interpreti",
  performer: "Interprete", sortNewest: "Più recenti", sortAdded: "Aggiunti di recente", sortUpdated: "Aggiornati di recente", sortLongest: "Più lunghi",
  sortShortest: "Più brevi", sortOldest: "Più vecchi", sortRelevant: "Più pertinenti", anyYear: "Qualsiasi anno", anyTag: "Qualsiasi tag",
  anyChannel: "Qualsiasi canale", relatedSearches: "Ricerche correlate", relatedVideos: "Video correlati", copyLink: "Copia link",
  copied: "Link copiato", min: "min", hourShort: "h", page: "Pagina", pages: "Pagine", all: "Tutti", more: "Altro", less: "Meno",
  history: "Cronologia", clear: "Svuota", remove: "Rimuovi", noSource: "Questo video non ha ancora una fonte.", playerStage: "Lettore video",
  released: "Pubblicato", duration: "Durata", videos: "video", noResultsHelp: "Prova con meno filtri o una parola più corta.",
  adultsOnly: "Solo per adulti (18+)", letters: "Lettere", openMenu: "Apri il menu", mainMenu: "Menu principale", skipToContent: "Vai al contenuto",
  emptyHistory: "Non hai ancora aperto nulla.", sortBy: "Ordina per", tagGroupOther: "Altri", filterLine: "Filtri",
};
const ru: W = {
  tags: "Теги", allTags: "Все теги", popularTags: "Популярные теги", channels: "Каналы", channel: "Канал", performers: "Исполнители",
  performer: "Исполнитель", sortNewest: "Новые", sortAdded: "Недавно добавленные", sortUpdated: "Недавно обновлённые", sortLongest: "Самые длинные",
  sortShortest: "Самые короткие", sortOldest: "Самые старые", sortRelevant: "Самые подходящие", anyYear: "Любой год", anyTag: "Любой тег",
  anyChannel: "Любой канал", relatedSearches: "Похожие запросы", relatedVideos: "Похожие видео", copyLink: "Копировать ссылку",
  copied: "Ссылка скопирована", min: "мин", hourShort: "ч", page: "Страница", pages: "Страницы", all: "Все", more: "Ещё", less: "Меньше",
  history: "История", clear: "Очистить", remove: "Удалить", noSource: "У этого видео пока нет источника.", playerStage: "Видеоплеер",
  released: "Дата выхода", duration: "Длительность", videos: "видео", noResultsHelp: "Попробуйте меньше фильтров или более короткое слово.",
  adultsOnly: "Только для взрослых (18+)", letters: "Буквы", openMenu: "Открыть меню", mainMenu: "Главное меню", skipToContent: "К содержимому",
  emptyHistory: "Пока ничего не открыто.", sortBy: "Сортировка", tagGroupOther: "Прочее", filterLine: "Фильтры",
};
const pl: W = {
  tags: "Tagi", allTags: "Wszystkie tagi", popularTags: "Popularne tagi", channels: "Kanały", channel: "Kanał", performers: "Wykonawcy",
  performer: "Wykonawca", sortNewest: "Najnowsze", sortAdded: "Ostatnio dodane", sortUpdated: "Ostatnio zaktualizowane", sortLongest: "Najdłuższe",
  sortShortest: "Najkrótsze", sortOldest: "Najstarsze", sortRelevant: "Najtrafniejsze", anyYear: "Dowolny rok", anyTag: "Dowolny tag",
  anyChannel: "Dowolny kanał", relatedSearches: "Powiązane wyszukiwania", relatedVideos: "Powiązane filmy", copyLink: "Kopiuj link",
  copied: "Link skopiowany", min: "min", hourShort: "godz.", page: "Strona", pages: "Strony", all: "Wszystkie", more: "Więcej", less: "Mniej",
  history: "Historia", clear: "Wyczyść", remove: "Usuń", noSource: "Ten film nie ma jeszcze źródła.", playerStage: "Odtwarzacz wideo",
  released: "Data premiery", duration: "Czas trwania", videos: "filmów", noResultsHelp: "Spróbuj użyć mniej filtrów lub krótszego słowa.",
  adultsOnly: "Tylko dla dorosłych (18+)", letters: "Litery", openMenu: "Otwórz menu", mainMenu: "Menu główne", skipToContent: "Przejdź do treści",
  emptyHistory: "Nic jeszcze nie otwarto.", sortBy: "Sortuj według", tagGroupOther: "Inne", filterLine: "Filtry",
};
const tr: W = {
  tags: "Etiketler", allTags: "Tüm etiketler", popularTags: "Popüler etiketler", channels: "Kanallar", channel: "Kanal", performers: "Oyuncular",
  performer: "Oyuncu", sortNewest: "En yeni", sortAdded: "Son eklenen", sortUpdated: "Son güncellenen", sortLongest: "En uzun",
  sortShortest: "En kısa", sortOldest: "En eski", sortRelevant: "En alakalı", anyYear: "Herhangi bir yıl", anyTag: "Herhangi bir etiket",
  anyChannel: "Herhangi bir kanal", relatedSearches: "İlgili aramalar", relatedVideos: "İlgili videolar", copyLink: "Bağlantıyı kopyala",
  copied: "Bağlantı kopyalandı", min: "dk", hourShort: "sa", page: "Sayfa", pages: "Sayfalar", all: "Tümü", more: "Daha fazla", less: "Daha az",
  history: "Geçmiş", clear: "Temizle", remove: "Kaldır", noSource: "Bu videonun henüz kaynağı yok.", playerStage: "Video oynatıcı",
  released: "Yayın tarihi", duration: "Süre", videos: "video", noResultsHelp: "Daha az filtre veya daha kısa bir kelime deneyin.",
  adultsOnly: "Yalnızca yetişkinler (18+)", letters: "Harfler", openMenu: "Menüyü aç", mainMenu: "Ana menü", skipToContent: "İçeriğe geç",
  emptyHistory: "Henüz hiçbir şey açılmadı.", sortBy: "Sırala", tagGroupOther: "Diğer", filterLine: "Filtreler",
};

export type Language = "en" | "fr" | "ar" | "de" | "nl" | "sv" | "da" | "nb" | "fi" | "es" | "pt" | "it" | "ru" | "pl" | "tr";
export type MyWords = W;
const words: Record<Language, MyWords> = { en, fr, ar, de, nl, sv, da, nb, fi, es, pt, it, ru, pl, tr };

export const myWords = (language: string): MyWords => words[language as Language] ?? en;
