"use client";
import { BookOpen } from "lucide-react";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { useHistory } from "@/lib/history";
import type { MyWords } from "@/lib/words";
import { Cover } from "./media";
import { Shelf } from "./shelf";

/** The first shelf: what this browser opened last. It is hidden when the history is empty. */
export function KeepReading({ w }: { w: MyWords }) {
  const { history } = useHistory();
  const { t } = useSite();
  if (!history.length) return null;
  return (
    <Shelf title={w.keepReading} more={w.history} moreHref="/me" previous={t.previousSlide} next={t.nextSlide}>
      {history.slice(0, 20).map((seen) => (
        <li key={seen.id} className="lb-shelf-item">
          <article className="lb-card">
            <div className="lb-cover">
              <Link href={seen.path} tabIndex={-1} aria-hidden="true" className="lb-cover-link"><Cover src={seen.poster} alt={seen.title} /></Link>
              <div className="lb-over kit-on-media">
                <Link href={seen.path} className="lb-read"><BookOpen size={18} aria-hidden="true" />{w.continueReading}</Link>
              </div>
            </div>
            <h3 className="lb-title"><Link href={seen.path} title={seen.title} dir="auto">{seen.title}</Link></h3>
            <p className="lb-sub">{seen.unit ?? ""}</p>
          </article>
        </li>
      ))}
    </Shelf>
  );
}
