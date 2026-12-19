// One small thumbnail: the picture, a one-line title, and one line of muted text. Pure markup, used by server and client pages.
import { Film } from "lucide-react";

export type CardData = { href: string; title: string; image: string; meta: string };

export function Thumb({ image, className = "" }: { image: string; className?: string }) {
  return (
    <span className={`xv-pic ${className}`}>
      {image ? <img src={image} alt="" width={640} height={360} loading="lazy" decoding="async" /> : <Film aria-hidden size={22} />}
    </span>
  );
}

export function Card({ href, title, image, meta, eager = false, extra }: CardData & { eager?: boolean; extra?: React.ReactNode }) {
  return (
    <li className="xv-card">
      <a href={href} className="xv-link" title={title}>
        <span className="xv-pic">
          {image ? (
            <img src={image} alt="" width={640} height={360} loading={eager ? "eager" : "lazy"} decoding="async" />
          ) : (
            <Film aria-hidden size={22} />
          )}
        </span>
        <span className="xv-t" dir="auto">{title}</span>
        {meta && <span className="xv-m">{meta}</span>}
      </a>
      {extra}
    </li>
  );
}

export const Grid = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <ul className={`xv-grid ${className}`}>{children}</ul>
);
