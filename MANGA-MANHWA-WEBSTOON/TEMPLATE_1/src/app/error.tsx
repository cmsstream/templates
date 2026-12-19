"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { Container } from "@/components/parts";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useSite();
  return (
    <Container className="grid min-h-[50vh] place-content-center gap-5 py-16 text-center">
      <h1 className="text-3xl font-black md:text-4xl">{t.somethingWrong}</h1>
      <p className="text-muted-foreground">{t.broke}</p>
      <div className="flex justify-center gap-3">
        <button type="button" onClick={reset} className="kit-button !rounded-full">{t.retry}</button>
        <Link href="/" className="kit-button kit-quiet !rounded-full">{t.backToHome}</Link>
      </div>
    </Container>
  );
}
