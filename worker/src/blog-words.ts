// The words of the BLOG template that kit/text.ts does not have, in the same 15 languages. The Worker writes them in the pages in
// the language of the website; the page gets all of them and shows the language of the visitor.
const en = {
  latest: "Latest posts", more: "Read next", minutes: "{n} min read", updated: "Updated", page: "Page {n}", newer: "Newer posts",
  older: "Older posts", searchPosts: "Search the blog", noPosts: "No posts here yet.", noMatch: "No post has these words. Try a shorter one.",
};
export type BlogWords = typeof en;
export const blogWords: Record<string, BlogWords> = {
  en,
  fr: { latest: "Derniers articles", more: "À lire ensuite", minutes: "{n} min de lecture", updated: "Mis à jour", page: "Page {n}", newer: "Articles plus récents",
    older: "Articles plus anciens", searchPosts: "Rechercher dans le blog", noPosts: "Aucun article ici pour le moment.", noMatch: "Aucun article ne contient ces mots. Essayez un mot plus court." },
  ar: { latest: "أحدث المقالات", more: "اقرأ أيضًا", minutes: "{n} د للقراءة", updated: "آخر تحديث", page: "الصفحة {n}", newer: "مقالات أحدث",
    older: "مقالات أقدم", searchPosts: "ابحث في المدونة", noPosts: "لا توجد مقالات هنا بعد.", noMatch: "لا يوجد مقال بهذه الكلمات. جرّب كلمة أقصر." },
  de: { latest: "Neueste Beiträge", more: "Weiterlesen", minutes: "{n} Min. Lesezeit", updated: "Aktualisiert", page: "Seite {n}", newer: "Neuere Beiträge",
    older: "Ältere Beiträge", searchPosts: "Blog durchsuchen", noPosts: "Hier gibt es noch keine Beiträge.", noMatch: "Kein Beitrag enthält diese Wörter. Versuchen Sie ein kürzeres Wort." },
  nl: { latest: "Nieuwste artikelen", more: "Lees verder", minutes: "{n} min leestijd", updated: "Bijgewerkt", page: "Pagina {n}", newer: "Nieuwere artikelen",
    older: "Oudere artikelen", searchPosts: "Zoeken in de blog", noPosts: "Hier staan nog geen artikelen.", noMatch: "Geen artikel bevat deze woorden. Probeer een korter woord." },
  sv: { latest: "Senaste inläggen", more: "Läs härnäst", minutes: "{n} min läsning", updated: "Uppdaterad", page: "Sida {n}", newer: "Nyare inlägg",
    older: "Äldre inlägg", searchPosts: "Sök i bloggen", noPosts: "Inga inlägg här ännu.", noMatch: "Inget inlägg har de orden. Prova ett kortare ord." },
  da: { latest: "Seneste indlæg", more: "Læs også", minutes: "{n} min. læsning", updated: "Opdateret", page: "Side {n}", newer: "Nyere indlæg",
    older: "Ældre indlæg", searchPosts: "Søg i bloggen", noPosts: "Ingen indlæg her endnu.", noMatch: "Ingen indlæg har de ord. Prøv et kortere ord." },
  nb: { latest: "Siste innlegg", more: "Les også", minutes: "{n} min lesing", updated: "Oppdatert", page: "Side {n}", newer: "Nyere innlegg",
    older: "Eldre innlegg", searchPosts: "Søk i bloggen", noPosts: "Ingen innlegg her ennå.", noMatch: "Ingen innlegg har disse ordene. Prøv et kortere ord." },
  fi: { latest: "Uusimmat kirjoitukset", more: "Lue seuraavaksi", minutes: "{n} min lukuaika", updated: "Päivitetty", page: "Sivu {n}", newer: "Uudemmat kirjoitukset",
    older: "Vanhemmat kirjoitukset", searchPosts: "Hae blogista", noPosts: "Täällä ei ole vielä kirjoituksia.", noMatch: "Näillä sanoilla ei löydy kirjoitusta. Kokeile lyhyempää sanaa." },
  es: { latest: "Últimos artículos", more: "Sigue leyendo", minutes: "{n} min de lectura", updated: "Actualizado", page: "Página {n}", newer: "Artículos más recientes",
    older: "Artículos más antiguos", searchPosts: "Buscar en el blog", noPosts: "Aún no hay artículos aquí.", noMatch: "Ningún artículo tiene esas palabras. Prueba con una más corta." },
  pt: { latest: "Últimos artigos", more: "Leia a seguir", minutes: "{n} min de leitura", updated: "Atualizado", page: "Página {n}", newer: "Artigos mais recentes",
    older: "Artigos mais antigos", searchPosts: "Pesquisar no blog", noPosts: "Ainda não há artigos aqui.", noMatch: "Nenhum artigo tem essas palavras. Tente uma mais curta." },
  it: { latest: "Ultimi articoli", more: "Leggi anche", minutes: "{n} min di lettura", updated: "Aggiornato", page: "Pagina {n}", newer: "Articoli più recenti",
    older: "Articoli meno recenti", searchPosts: "Cerca nel blog", noPosts: "Qui non ci sono ancora articoli.", noMatch: "Nessun articolo contiene queste parole. Prova con una più corta." },
  ru: { latest: "Последние статьи", more: "Читайте также", minutes: "{n} мин чтения", updated: "Обновлено", page: "Страница {n}", newer: "Более новые статьи",
    older: "Более старые статьи", searchPosts: "Поиск по блогу", noPosts: "Здесь пока нет статей.", noMatch: "Нет статей с такими словами. Попробуйте слово короче." },
  pl: { latest: "Najnowsze wpisy", more: "Czytaj dalej", minutes: "{n} min czytania", updated: "Aktualizacja", page: "Strona {n}", newer: "Nowsze wpisy",
    older: "Starsze wpisy", searchPosts: "Szukaj na blogu", noPosts: "Nie ma tu jeszcze wpisów.", noMatch: "Żaden wpis nie zawiera tych słów. Spróbuj krótszego." },
  tr: { latest: "Son yazılar", more: "Sıradaki yazılar", minutes: "{n} dk okuma", updated: "Güncellendi", page: "Sayfa {n}", newer: "Daha yeni yazılar",
    older: "Daha eski yazılar", searchPosts: "Blogda ara", noPosts: "Burada henüz yazı yok.", noMatch: "Bu kelimelerle bir yazı yok. Daha kısa bir kelime deneyin." },
};
export const blogWordsFor = (language: string): BlogWords => blogWords[language] ?? en;
