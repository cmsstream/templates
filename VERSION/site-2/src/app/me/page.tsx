import type { Metadata } from "next";
import Container from "@/components/container";
import MyList from "./my-list";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/lib/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).account, robots: { index: false } };
}

export default function Page() {
  return (
    <Container className="pt-28 pb-16 min-h-[70vh]">
      <MyList />
    </Container>
  );
}
