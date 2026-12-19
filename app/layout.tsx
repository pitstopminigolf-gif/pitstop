import type { Metadata, Viewport } from "next";
// fuentes servidas desde el propio sitio (sin Google Fonts)
import "@fontsource/passion-one/400.css";
import "@fontsource/passion-one/700.css";
import "@fontsource/open-sauce-sans/400.css";
import "@fontsource/open-sauce-sans/500.css";
import "@fontsource/open-sauce-sans/700.css";
import "@/styles/tokens.css";
import "./globals.css";
import "@/styles/pages.css";
import { BRAND } from "@/content/sections";
import { PALETTE } from "@/lib/brand-tokens";
import SiteShell from "@/components/site/SiteShell";
import SmoothScroll from "@/components/site/SmoothScroll";
import Footer from "@/components/site/Footer";

// title, description, canonical, Open Graph y Twitter de la landing y del aviso: lib/metadata.ts
export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: `Pit Stop Mini Golf | Minigolf en ${BRAND.city}`,
    template: "%s | Pit Stop Mini Golf",
  },
};

export const viewport: Viewport = {
  themeColor: PALETTE.cream, // igual que el header
  width: "device-width",
  initialScale: 1,
  // el sitio ocupa toda la pantalla (notch, barra de gestos); el CSS respeta las áreas seguras
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body>
        <SmoothScroll />
        <SiteShell footer={<Footer />}>{children}</SiteShell>
      </body>
    </html>
  );
}
