import { NotFoundView } from "@/components/lib/not-found-view";
import { context } from "@/lib/context";

export default async function NotFound() {
  const { t, w } = await context();
  return <NotFoundView t={t} w={w} />;
}
