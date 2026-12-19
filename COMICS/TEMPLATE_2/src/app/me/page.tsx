import type { Metadata } from "next";
import { MyList } from "./my-list";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).account, robots: { index: false } };
}

export default function Page() {
  return <MyList />;
}
