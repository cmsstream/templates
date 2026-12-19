import Link from "@/components/link";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export default async function NotFound() {
  const t = wordsFor((await getSite()).language);
  return (
    <div className="gc-panel mx-auto my-10 max-w-xl p-10 text-center">
      <p className="text-6xl font-extrabold text-muted-foreground" aria-hidden="true">404</p>
      <h1 className="mt-3 text-2xl font-extrabold">{t.lost}</h1>
      <Link href="/" className="kit-button !rounded-full mt-6">{t.goHome}</Link>
    </div>
  );
}
