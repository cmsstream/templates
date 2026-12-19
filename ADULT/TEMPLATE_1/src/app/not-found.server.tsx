import Link from "@/components/link";
import { getSite } from "@/kit/cms";
import { textFor } from "@/lib/words";

export default async function NotFound() {
  const t = textFor((await getSite()).language);
  return (
    <div className="grid place-items-center gap-3 py-20 text-center">
      <h1 className="text-xl font-extrabold md:text-2xl">{t.lost}</h1>
      <div className="flex flex-wrap justify-center gap-2">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-[var(--r)] bg-primary px-5 text-sm font-bold text-primary-foreground">{t.goHome}</Link>
        <Link href="/categories" className="inline-flex min-h-11 items-center rounded-[var(--r)] border border-border bg-secondary px-5 text-sm font-semibold">{t.categories}</Link>
      </div>
    </div>
  );
}
