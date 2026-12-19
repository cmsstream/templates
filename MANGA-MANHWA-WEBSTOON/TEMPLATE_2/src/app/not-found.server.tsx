import Link from "@/components/link";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export default async function NotFound() {
  const t = wordsFor((await getSite()).language);
  return (
    <div className="dex-card mx-auto flex max-w-md flex-col items-start gap-3 p-5">
      <h1 className="text-lg font-extrabold">{t.lost}</h1>
      <Link href="/" className="dex-btn" data-primary>{t.goHome}</Link>
    </div>
  );
}
