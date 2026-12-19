import Link from "@/components/link";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export default async function NotFound() {
  const site = await getSite();
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  return (
    <div className="wrap py-14 text-center">
      <h1 className="text-xl font-bold">{t.lost}</h1>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn btn-main">{t.goHome}</Link>
        <Link href="/random" prefetch={false} className="btn">{w.random}</Link>
      </div>
    </div>
  );
}
