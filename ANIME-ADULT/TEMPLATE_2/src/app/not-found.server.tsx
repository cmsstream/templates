import { Frame } from "@/components/frame";
import { Notice } from "@/components/ui";
import { context } from "@/lib/page";

export default async function NotFound() {
  const { t } = await context();
  return (
    <Frame>
      <h1 className="cb-h1">{t.lost}</h1>
      <Notice text={t.nothing} action={{ label: t.goHome, href: "/" }} />
    </Frame>
  );
}
