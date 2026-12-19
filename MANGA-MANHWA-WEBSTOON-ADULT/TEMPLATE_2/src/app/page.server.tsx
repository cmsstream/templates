import { cookies } from "next/headers";
import { getSite } from "@/kit/cms";
import { VIEW_COOKIE } from "@/lib/gallery";
import { GalleryView, loadGallery } from "@/views/gallery";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const site = await getSite();
  const raw = await searchParams;
  const saved = (await cookies()).get(VIEW_COOKIE)?.value;
  return <GalleryView site={site} kind="home" raw={raw} savedView={saved} data={await loadGallery(site, "home", raw)} />;
}
