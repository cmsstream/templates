import { BookX, CloudOff } from "lucide-react";
import Link from "@/components/link";

/** The catalog does not answer: the frame stays and the visitor can try again. */
export function Down({ text, retry, href }: { text: string; retry: string; href: string }) {
  return (
    <div className="lb-state" role="status">
      <CloudOff size={32} strokeWidth={1.5} aria-hidden="true" />
      <p dir="auto">{text}</p>
      <Link href={href} className="lb-btn" data-primary>{retry}</Link>
    </div>
  );
}

/** No results: say it and offer a way out. */
export function Empty({ text, action }: { text: string; action?: { href: string; label: string } }) {
  return (
    <div className="lb-state">
      <BookX size={32} strokeWidth={1.5} aria-hidden="true" />
      <p dir="auto">{text}</p>
      {action && <Link href={action.href} className="lb-btn">{action.label}</Link>}
    </div>
  );
}
