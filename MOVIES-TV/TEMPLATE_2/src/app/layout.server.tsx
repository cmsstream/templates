// The settings come from the CMS on the server; the HTML has the style from the start.
import "./globals.css";
import "./mag.css";
import "@/kit/theme.css";
import "@/kit/fonts";
import type { Metadata, Viewport } from "next";
import { SiteShell } from "@/components/site-shell";
import { WebAnalytics } from "@/kit/analytics";
import { getSite } from "@/kit/cms";
import { MODE_SCRIPT } from "@/kit/mode";
import { siteMetadata, styleAttributes, themeStyle } from "@/kit/seo";

export const dynamic = "force-dynamic";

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
      <body className="antialiased mag-body-shell">
        <SiteShell site={site}>{children}</SiteShell>
        <WebAnalytics site={site} />
      </body>
    </html>
  );
}
