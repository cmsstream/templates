// Static build (ADR-002): one copy of this page serves all the websites of the template. The browser loads the
// settings of its domain (components/static-site.tsx); the Worker of Cloudflare writes the SEO tags.
import "./globals.css";
import "./mag.css";
import "@/kit/theme.css";
import "@/kit/fonts";
import { StaticSite } from "@/components/static-site";
import { MODE_SCRIPT } from "@/kit/mode";

// No metadata here: the Worker writes the title and the SEO tags of each page; Next.js must not replace them.

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body className="antialiased mag-body-shell">
        <StaticSite>{children}</StaticSite>
      </body>
    </html>
  );
}
