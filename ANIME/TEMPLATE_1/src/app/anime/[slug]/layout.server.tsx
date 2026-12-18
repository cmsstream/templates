import type { Metadata } from "next";
import { aniListAllowed, getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { fetchAnimeInfo } from "@/lib/anilist";

async function load(slug: string) {
  const id = Number(slug);
  const site = await getSite();
  if (!Number.isInteger(id) || !aniListAllowed(site, id)) return null;
  return fetchAnimeInfo(id).catch(() => null);
}

const nameOf = (info: NonNullable<Awaited<ReturnType<typeof fetchAnimeInfo>>>) => info.title.english || info.title.romaji;

/** The title page renders in the browser; this server part gives Google its name, text and data. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const info = await load((await params).slug);
  if (!info) return { robots: { index: false } };
  return { ...titleMetadata(nameOf(info), info.description, info.coverImage.extraLarge), alternates: { canonical: `/anime/${info.id}` } };
}

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const info = await load((await params).slug);
  return (
    <>
      {info && (
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: titleJsonLd(nameOf(info), info.coverImage.extraLarge, info.description) }} />
      )}
      {children}
    </>
  );
}
