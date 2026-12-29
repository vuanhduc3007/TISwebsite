import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import { SITE_NAME } from "@/lib/seo/metadata";
import { SITE_URL } from "@/lib/seo/urls";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: SITE_NAME, template: "%s | TIS" },
  formatDetection: { telephone: false }
};

export const viewport: Viewport = { themeColor: "#ffffff" };

// Runs before the first paint so a saved dark theme never flashes white.
const THEME_SCRIPT = `try{document.documentElement.dataset.theme=localStorage.getItem("tis-theme")==="dark"?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" data-theme="light" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>{children}</body>
    </html>
  );
}
