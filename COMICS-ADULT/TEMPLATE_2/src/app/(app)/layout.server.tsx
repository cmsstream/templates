// The media-library frame: permanent drawer on the left, content on the right. It reads the publishers on the server.
import { publishers } from "@/catalog";
import { Frame, POSTER_SCRIPT } from "@/components/lib/frame";
import { context } from "@/lib/context";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { site, t, w } = await context();
  const libraries = await publishers().catch(() => []);
  return <Frame site={site} t={t} w={w} libraries={libraries} script={<script dangerouslySetInnerHTML={{ __html: POSTER_SCRIPT }} />}>{children}</Frame>;
}
