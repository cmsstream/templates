import { cookies } from "next/headers";
import { Gallery } from "@/components/eh/gallery";
import { getSite } from "@/kit/cms";
import { VIEW_COOKIE } from "@/lib/gallery";
import { myWords } from "@/lib/words";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const site = await getSite();
  const saved = (await cookies()).get(VIEW_COOKIE)?.value;
  return <Gallery site={site} path="/" raw={await searchParams} savedView={saved} heading={myWords(site.language).homeHeading} withMini />;
}
