// Server build (ADR-002): the settings come from the CMS on the server; the HTML has the style from the start.
import "./globals.css";
import "@/kit/theme.css";
import "@/kit/sections.css";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { WebAnalytics } from "@/kit/analytics";
import { getSite } from "@/kit/cms";
import { siteMetadata, styleAttributes, themeStyle } from "@/kit/seo";
import "@/kit/fonts";
import { MODE_SCRIPT } from "@/kit/mode";
import { SiteShell } from "@/components/site-shell";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export async function generateMetadata(): Promise<Metadata> {
  return siteMetadata(await getSite());
}

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: (await getSite()).color };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const site = await getSite();
  return (
    <html lang={site.language} dir={site.language === "ar" ? "rtl" : "ltr"} style={themeStyle(site)} {...styleAttributes(site)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body className={`${geistSans.className} antialiased max-w-[100vw] overflow-x-hidden`}>
        <SiteShell site={site}>{children}</SiteShell>
        <WebAnalytics site={site} />
      </body>
    </html>
  );
}
