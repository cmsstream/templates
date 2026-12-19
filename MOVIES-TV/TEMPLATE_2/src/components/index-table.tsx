"use client";
import Link from "@/components/link";
import { useState } from "react";

export type Row = { href: string; name: string; year: string; country: string; score: string; still: string };

/** The typographic index: one row for each title; a picture shows beside the table for the row with pointer or focus. */
export function IndexTable({ rows, heads }: { rows: Row[]; heads: { title: string; year: string; country: string; score: string } }) {
  const [on, setOn] = useState<Row | null>(null);
  return (
    <div className="mag-index">
      <table className="mag-table">
        <thead>
          <tr className="mag-small-caps">
            <th scope="col" dir="auto">{heads.title}</th><th scope="col">{heads.year}</th>
            <th scope="col" className="mag-hide-sm">{heads.country}</th><th scope="col">{heads.score}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.href} onMouseEnter={() => setOn(r)}>
              <td><Link href={r.href} onFocus={() => setOn(r)}>{r.name}</Link></td>
              <td className="mag-num mag-muted">{r.year}</td>
              <td className="mag-muted mag-hide-sm">{r.country}</td>
              <td className="mag-num mag-muted">{r.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mag-index-still" aria-hidden="true">
        <span className="mag-still" style={{ aspectRatio: "16/9" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {on?.still && <img src={on.still} alt="" width={1280} height={720} />}
        </span>
      </div>
    </div>
  );
}
