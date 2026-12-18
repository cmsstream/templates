// Static build (ADR-002): one page for all the titles. The Worker serves /anime/_ for every /anime/<id> address and
// writes the SEO tags; the page reads the ID from the address in the browser (lib/slug.ts).
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: "_" }];
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
