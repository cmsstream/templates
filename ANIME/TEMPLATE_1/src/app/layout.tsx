import "./globals.css";
import "@/kit/theme.css";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import NavBar from "@/components/navbar";
import Footer from "@/components/footer";
import QueryProvider from "@/providers/query-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import { WebAnalytics } from "@/kit/analytics";
import { getSite } from "@/kit/cms";
import { mainIsDark, siteMetadata, styleAttributes, themeStyle } from "@/kit/seo";
import "@/kit/fonts";
import { MODE_SCRIPT } from "@/kit/mode";
import { wordsFor } from "@/kit/text";
import { SiteProvider } from "@/components/site-context";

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
  const t = wordsFor(site.language);
  return (
    <html lang={site.language} dir={site.language === "ar" ? "rtl" : "ltr"} style={themeStyle(site)} {...styleAttributes(site)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body className={`${geistSans.className} antialiased max-w-[100vw] overflow-x-hidden`}>
        <ThemeProvider attribute="class" defaultTheme={site.dark ? "dark" : "light"} forcedTheme="dark" disableTransitionOnChange>
          <QueryProvider>
            <SiteProvider ads={site.ads} language={site.language}>
            {site.age_group === "18" && <AgeGate t={t} />}
            <NavBar name={site.name} logo={site.logo_url || site.icon_url} listLabel={t.account} mainIsDark={mainIsDark(site)} />
            <AdPlace label={t.ad} ads={site.ads} place="header" className="kit-ads pt-24 px-4" />
            {children}
            <AdPlace label={t.ad} ads={site.ads} place="footer" className="kit-ads px-4" />
            <Footer site={site} t={t} />
            </SiteProvider>
          </QueryProvider>
        </ThemeProvider>
        <ClickAds ads={site.ads} />
        <PageScripts ads={site.ads} />
        <WebAnalytics site={site} />
        <Toaster />
      </body>
    </html>
  );
}
