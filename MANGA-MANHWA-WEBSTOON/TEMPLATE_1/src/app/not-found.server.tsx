import Link from "@/components/link";
import { Container } from "@/components/parts";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export default async function NotFound() {
  const t = wordsFor((await getSite()).language);
  return (
    <Container className="grid min-h-[50vh] place-content-center gap-5 py-16 text-center">
      <h1 className="text-3xl font-black md:text-5xl">{t.lost}</h1>
      <Link href="/" className="kit-button mx-auto !rounded-full">{t.goHome}</Link>
    </Container>
  );
}
