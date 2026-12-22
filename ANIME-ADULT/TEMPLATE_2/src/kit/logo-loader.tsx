// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The loading state of all templates: the logo of the website (its name if it has no logo) over a thin bar in the brand
// color. The logo, the name and the word "Loading" are CSS variables on <html> (themeStyle in seo.ts), thus it needs no
// props and also works in app/loading.tsx and inside the video player. The CSS is in theme.css.

/** size "page": the middle of an empty page. "cover": over the whole parent (the parent has a position). "box": in the flow. */
export function LogoLoader({ size = "box", className = "" }: { size?: "page" | "cover" | "box"; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={`kit-loader kit-loader-${size} ${className}`}>
      <span className="kit-loader-logo" aria-hidden="true" />
      <span className="kit-loader-bar" aria-hidden="true" />
      <span className="kit-loader-word" />
    </div>
  );
}

/** The same loader as text, for a player that takes HTML (ArtPlayer: icons.loading). */
export const LOGO_LOADER_HTML =
  '<span class="kit-loader kit-loader-box"><span class="kit-loader-logo"></span><span class="kit-loader-bar"></span></span>';
