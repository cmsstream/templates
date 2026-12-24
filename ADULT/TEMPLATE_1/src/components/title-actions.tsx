"use client";
import { Flag } from "lucide-react";
import Link from "@/components/link";
import { useEffect } from "react";
import { SaveButton } from "./save-button";
import { useHistory } from "@/lib/history";
import { useT } from "@/lib/use-t";
import { ShareMenu } from "@/kit/share-menu";

const button = "inline-flex min-h-11 items-center gap-2 rounded-[var(--r)] border border-border bg-secondary px-3.5 text-sm font-semibold hover:bg-card md:min-h-10";

/** Save, share (the menu of the kit) and report. */
export function TitleActions({ item, reportHref }: { item: { id: string; title: string; poster: string }; reportHref: string }) {
  const { t } = useT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SaveButton item={item} variant="full" />
      <ShareMenu t={t} title={item.title} className={button} />
      <Link href={reportHref} className={button}><Flag className="size-4" aria-hidden="true" />{t.report}</Link>
    </div>
  );
}

/** The title is added to the history of this browser when the page opens. */
export function HistoryMark({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { add } = useHistory();
  useEffect(() => { add({ id, title, poster, path: `/title/${id}` }); }, [add, id, title, poster]);
  return null;
}
