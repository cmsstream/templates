// One frame for all the pages of all the blogs. The Worker writes the title, the SEO tags and the content of each page.
import "./globals.css";
import "@/kit/theme.css";
import "@/kit/fonts";
import { Shell } from "@/components/shell";
import { MODE_SCRIPT } from "@/kit/mode";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html suppressHydrationWarning>
      <head>
        {/* The Worker reads it: the markup of this template (TEMPLATES/worker/src/blog-looks.ts). */}
        <meta name="blog-look" content="2" />
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
