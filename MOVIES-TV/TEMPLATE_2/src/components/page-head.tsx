/** The head of an inner page: a small caps label, one very large h1, and an optional line. */
export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mag-page-head">
      {eyebrow && <p className="mag-small-caps">{eyebrow}</p>}
      <h1 className="mag-display mag-d1" dir="auto">{title}</h1>
      {children}
    </header>
  );
}
