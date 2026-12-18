// Static build (ADR-002): one copy of this page serves all the websites of the template. The browser loads the
// settings of its domain (components/static-site.tsx); the Worker of Cloudflare writes the SEO tags.
import "./globals.css";
import "@/kit/theme.css";
import type { Metadata } from "next";
import localFont from "next/font/local";

import "@/kit/fonts";
import { MODE_SCRIPT } from "@/kit/mode";
import { StaticSite } from "@/components/static-site";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = { title: " " }; // the Worker writes the real title and description

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body className={`${geistSans.className} antialiased max-w-[100vw] overflow-x-hidden`}>
        <StaticSite>{children}</StaticSite>
      </body>
    </html>
  );
}
