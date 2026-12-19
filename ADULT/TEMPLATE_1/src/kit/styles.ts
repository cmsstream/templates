// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// ADR-002: a website = template + style + brand. The style (styles.json) and the brand color of the website make
// all the CSS variables of theme.css. A template never uses fixed colors, fonts or radius: only these variables.
// Readable text: the text color moves to lighter or darker until its contrast is 7:1 on the background and
// 4.5:1 on the surfaces (WCAG AAA / AA), with any brand color.
import STYLE_FILE from "./styles.json";

export type Layout =
  | "standard" | "bento" | "magazine" | "gallery" | "masonry" | "dashboard" | "fullscreen" | "compact" | "editorial"
  | "showcase" | "streaming";
type Tone = { l: number; tint: number; hue?: number; alpha?: number };
export type Style = {
  name: string; kind: "look" | "layout"; layout: Layout; mode: "dark" | "light";
  bg: Tone; surface: Tone; text: Tone;
  font: { heading: string; body: string };
  heading: { weight: number; case: "none" | "uppercase"; tracking: string };
  radius: string; border: string; shadow: string; blur: string;
  spacing: "compact" | "normal" | "relaxed"; motion: "none" | "soft" | "bold"; borderColor?: "text" | "brand";
};

export const STYLES = STYLE_FILE.styles as Record<string, Style>;
export const STYLE_IDS = Object.keys(STYLES);
export const DEFAULT_STYLE = "streaming-platform";
export const styleOf = (id?: string | null): Style => STYLES[id ?? ""] ?? STYLES[DEFAULT_STYLE];

const SPACING = { compact: "0.21rem", normal: "0.25rem", relaxed: "0.3rem" } as const; // Tailwind 4 --spacing
const MOTION = { none: "0ms", soft: "200ms", bold: "350ms" } as const;

// --- Colors ---------------------------------------------------------------------------------------------------------

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const isHex = (c?: string | null): c is string => /^#[0-9a-f]{6}$/i.test(c ?? "");

function rgbOf(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
}

function hslOf(hex: string): [number, number, number] {
  const [r, g, b] = rgbOf(hex);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function hexOf(h: number, s: number, l: number): string {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `#${[f(0), f(8), f(4)].map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** Relative luminance (WCAG). */
function luminance(hex: string) {
  return rgbOf(hex)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
}

/** Contrast ratio of two colors (1 to 21). */
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Black or white: the one with more contrast on this color (always 4.58:1 or more). */
export const inkOn = (color: string) => (contrast(color, "#000000") >= contrast(color, "#ffffff") ? "#000000" : "#ffffff");

function tone(brand: string, t: Tone) {
  const [h, s] = hslOf(brand);
  const hue = t.hue ?? h;
  const sat = (t.hue === undefined ? s : 0.6) * t.tint;
  return hexOf(hue, sat, t.l / 100);
}

/** The text color: the tone of the style, moved until it is readable on the background and the surface. */
function readableText(brand: string, t: Tone, bg: string, surface: string, dark: boolean) {
  let l = t.l;
  let color = tone(brand, { ...t, l });
  while ((contrast(color, bg) < 7 || contrast(color, surface) < 4.5) && l > 0 && l < 100) {
    l += dark ? 1 : -1;
    color = tone(brand, { ...t, l });
  }
  return color;
}

function rgba(hex: string, alpha: number) {
  const [r, g, b] = rgbOf(hex).map((v) => Math.round(v * 255));
  return `rgb(${r} ${g} ${b} / ${alpha})`;
}

/** The palette of a style for a brand color. surface: the solid color (contrast); surfaceFill: with transparency. */
export function palette(styleId: string | null | undefined, brandColor: string) {
  const style = styleOf(styleId);
  const brand = isHex(brandColor) ? brandColor.toLowerCase() : "#e9376b";
  const dark = style.mode === "dark";
  const bg = tone(brand, style.bg);
  const surface = tone(brand, style.surface);
  const text = readableText(brand, style.text, bg, surface, dark);
  // The other mode (the switch of the visitor): the same tints in the opposite lightness.
  const flip = (t: Tone): Tone => ({ ...t, l: 100 - t.l });
  const otherBg = tone(brand, flip(style.bg));
  const otherSurface = tone(brand, flip(style.surface));
  const otherText = readableText(brand, flip(style.text), otherBg, otherSurface, !dark);
  return {
    brand, brandInk: inkOn(brand), dark, bg, surface, text,
    surfaceFill: style.surface.alpha ? rgba(surface, style.surface.alpha) : surface,
    other: { bg: otherBg, surface: otherSurface, text: otherText },
  };
}

/** All the CSS variables of a website (put them on <html style>), and the attributes data-style and data-layout. */
export function styleVariables(styleId: string | null | undefined, brandColor: string) {
  const id = STYLES[styleId ?? ""] ? (styleId as string) : DEFAULT_STYLE;
  const style = STYLES[id];
  const p = palette(id, brandColor);
  const borderColor = style.borderColor === "text" ? "var(--kit-text)" : style.borderColor === "brand" ? "var(--brand)" : "";
  const vars: Record<string, string> = {
    "--brand": p.brand, "--brand-ink": p.brandInk,
    "--main-bg": p.bg, "--main-surface": p.surfaceFill, "--main-surface-solid": p.surface, "--main-text": p.text,
    "--other-bg": p.other.bg, "--other-surface": p.other.surface, "--other-text": p.other.text,
    "--kit-radius": style.radius, "--kit-border-width": style.border, "--kit-shadow": style.shadow, "--kit-blur": style.blur,
    "--font-heading": style.font.heading, "--font-body": style.font.body,
    "--heading-weight": String(style.heading.weight), "--heading-case": style.heading.case,
    "--heading-tracking": style.heading.tracking,
    "--spacing": SPACING[style.spacing], "--kit-motion": MOTION[style.motion],
  };
  if (borderColor) vars["--kit-border-color"] = borderColor;
  return { id, style, vars, attributes: { "data-style": id, "data-layout": style.layout, "data-tone": p.dark ? "dark" : "light" } };
}
