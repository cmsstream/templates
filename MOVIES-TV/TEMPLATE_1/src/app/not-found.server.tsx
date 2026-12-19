import Link from "@/components/link";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export default async function NotFound() {
  const t = wordsFor((await getSite()).language);
  return (
    <div className="flex min-h-[70svh] flex-col items-center justify-center gap-5 px-[var(--gutter)] pt-[var(--hdr)] text-center">
      <h1 className="text-[clamp(2rem,6vw,4rem)] font-black leading-tight">{t.lost}</h1>
      <Link href="/" className="kit-button">{t.goHome}</Link>
    </div>
  );
}
