// A small tag that links to the search with this tag (or genre) on.
import Link from "@/components/link";

export function TagLink({ tag, small }: { tag: { name: string; kind: "genres" | "tags" }; small?: boolean }) {
  return (
    <Link href={`/search?${tag.kind}=${encodeURIComponent(tag.name)}`} prefetch={false} className={small ? "eh-tag eh-tag-s" : "eh-tag"}>
      {tag.name}
    </Link>
  );
}
