import Link from "@/components/link";
import { PageBand } from "@/components/cards";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export default async function NotFound() {
  const t = wordsFor((await getSite()).language);
  return (
    <>
      <PageBand kicker="404" title={t.lost} />
      <div className="cx-wrap cx-section"><Link href="/" className="cx-btn">{t.goHome}</Link></div>
    </>
  );
}
