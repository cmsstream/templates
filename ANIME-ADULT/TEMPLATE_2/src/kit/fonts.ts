// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// ADR-002: the fonts of the 20 styles (styles.json), served with the static files of the template: no request to
// Google (GDPR). A browser downloads a font file only when the page uses it, thus the fonts of the other styles
// cost nothing. Each template needs these packages in its package.json (npm install them once):
//   @fontsource-variable/inter oswald playfair-display source-serif-4 space-grotesk nunito noto-serif-jp noto-sans-jp
//   orbitron exo-2 cormorant-garamond, and @fontsource/poppins @fontsource/rajdhani (no variable version).
// Import this file one time, in the root layout: import "@/kit/fonts";
import "@fontsource-variable/inter";
import "@fontsource-variable/oswald";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/nunito";
import "@fontsource-variable/noto-serif-jp";
import "@fontsource-variable/noto-sans-jp";
import "@fontsource-variable/orbitron";
import "@fontsource-variable/exo-2";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/rajdhani/400.css";
import "@fontsource/rajdhani/600.css";
import "@fontsource/rajdhani/700.css";
