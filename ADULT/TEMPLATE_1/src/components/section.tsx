import { ChevronRight } from "lucide-react";
import Link from "@/components/link";

/** The head of a section: the title at the start, "view more" at the end. */
export function SectionHead({ title, more, href }: { title: string; more?: string; href?: string }) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-3">
      <h2 className="flex min-w-0 items-center gap-2 text-base font-extrabold leading-tight md:text-lg">
        <span className="h-5 w-1 shrink-0 rounded-full bg-[var(--brand)]" aria-hidden="true" />
        <span className="truncate" dir="auto">{title}</span>
      </h2>
      {href && more && (
        <Link href={href} className="inline-flex min-h-8 shrink-0 items-center gap-0.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          {more}<ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
