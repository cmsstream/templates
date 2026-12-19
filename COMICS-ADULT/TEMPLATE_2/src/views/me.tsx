import { Toolbar } from "@/components/lib/toolbar";
import type { Site } from "@/kit/cms";
import { siteWords } from "@/lib/site-words";
import { MyList } from "@/app/(app)/me/my-list";

export function MeView({ site }: { site: Site }) {
  const { t, w, lang } = siteWords(site);
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={t.account} />
      <div className="lb-page"><MyList w={w} /></div>
    </>
  );
}
