import Link from "@/components/link";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export default async function NotFound() {
  const t = wordsFor((await getSite()).language);
  return (
    <div className="cf-panel cf-bubble cf-empty">
      <h1>{t.lost}</h1>
      <Link className="cf-btn cf-btn-primary" href="/">{t.goHome}</Link>
    </div>
  );
}
