import type { Metadata } from "next";
import { Toolbar } from "@/components/lib/toolbar";
import { context } from "@/lib/context";
import { MyList } from "./my-list";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await context();
  return { title: t.account, robots: { index: false } };
}

export default async function Page() {
  const { t, w, lang } = await context();
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={t.account} />
      <div className="lb-page"><MyList w={w} /></div>
    </>
  );
}
