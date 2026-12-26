// Static build (ADR-002): one copy of this page serves all the websites of the template. The browser loads the
// settings of its domain (components/static-site.tsx); the Worker of Cloudflare writes the SEO tags.
import "./globals.css";
import "@/kit/theme.css";
import "@/kit/sections.css";
import type { Viewport } from "next";
import localFont from "next/font/local";

import "@/kit/fonts";
import { INSTALL_SCRIPT } from "@/kit/install";
import { MODE_SCRIPT } from "@/kit/mode";
import { StaticSite } from "@/components/static-site";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

// No metadata here: the Worker writes the title and the SEO tags of each page; Next.js must not replace them.

/** The app on the home screen uses the full screen; the bars keep out of the notch and the home bar (safe-area-inset). */
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INSTALL_SCRIPT }} />
        <link rel="manifest" href="/manifest.webmanifest" />
      </head>
      <body className={`${geistSans.className} antialiased max-w-[100vw] overflow-x-hidden`}>
        <StaticSite>{children}</StaticSite>
      </body>
    </html>
  );
}
