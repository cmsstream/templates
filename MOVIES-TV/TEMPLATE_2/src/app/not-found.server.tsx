import Link from "@/components/link";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export default async function NotFound() {
  const t = wordsFor((await getSite()).language);
  return (
    <div className="mag-page-head" style={{ minHeight: "50vh" }}>
      <h1 className="mag-display mag-d1">{t.lost}</h1>
      <p><Link href="/" className="mag-link mag-small-caps">{t.goHome}</Link></p>
    </div>
  );
}
