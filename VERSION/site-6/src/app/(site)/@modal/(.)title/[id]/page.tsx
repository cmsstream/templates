import { notFound } from "next/navigation";
import { CatalogDownNote } from "@/components/catalog-down";
import { ModalFrame } from "@/components/modal-frame";
import { TitleView } from "@/components/title-view";
import { CatalogDown } from "@/catalog";
import { getSite } from "@/kit/cms";
import { loadTitle } from "@/lib/title-data";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ season?: string }> };

export default async function TitleModal({ params, searchParams }: Props) {
  const site = await getSite();
  const [{ id }, { season }] = await Promise.all([params, searchParams]);
  const found = await loadTitle(site, id, season).catch((e) => (e instanceof CatalogDown ? ("down" as const) : Promise.reject(e)));
  if (found === "down") return <ModalFrame labelledBy="title-heading"><h2 id="title-heading" className="sr-only" dir="auto">{site.name}</h2><CatalogDownNote language={site.language} /></ModalFrame>;
  if (!found) notFound();
  return (
    <ModalFrame labelledBy="title-heading">
      <TitleView {...found} language={site.language} modal />
    </ModalFrame>
  );
}
