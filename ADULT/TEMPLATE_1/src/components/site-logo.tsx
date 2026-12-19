import type { Site } from "@/kit/cms";

/** The logo of the website: the image of the CMS, or the name (the last word on a brand-colored plate). */
export function SiteLogo({ site, className = "" }: { site: Pick<Site, "name" | "logo_url">; className?: string }) {
  if (site.logo_url) {
    return <img src={site.logo_url} alt={site.name} height={32} className={`h-8 w-auto max-w-[9.5rem] object-contain ${className}`} />;
  }
  const words = site.name.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : "";
  return (
    <span className={`inline-flex items-center gap-1 text-xl font-black leading-none tracking-tight ${className}`} style={{ fontFamily: "var(--font-heading, inherit)" }}>
      <span className="truncate">{words.join(" ")}</span>
      {last && <span className="rounded-[calc(var(--r)*0.6)] bg-primary px-1.5 py-1 text-primary-foreground">{last}</span>}
    </span>
  );
}
