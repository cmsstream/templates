import type { Metadata } from "next";
import { context } from "@/lib/context";
import { MeView } from "@/views/me";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await context();
  return { title: t.account, robots: { index: false } };
}

export default async function Page() {
  const { site } = await context();
  return <MeView site={site} />;
}
