import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export default async function NotFound() {
  const t = wordsFor((await getSite()).language), w = myWords((await getSite()).language);
  return (
    <div className="xv-empty">
      <h1 className="xv-h1">{t.lost}</h1>
      <p><a href="/">{t.goHome}</a> · <a href="/tags">{w.allTags}</a></p>
    </div>
  );
}
