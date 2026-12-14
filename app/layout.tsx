import type { Metadata, Viewport } from "next";
// fuentes servidas desde el propio sitio (sin Google Fonts)
import "@fontsource/passion-one/400.css";
import "@fontsource/passion-one/700.css";
import "@fontsource/open-sauce-sans/400.css";
import "@fontsource/open-sauce-sans/500.css";
import "@fontsource/open-sauce-sans/700.css";
import "@/styles/tokens.css";
import "./globals.css";
import { BRAND } from "@/content/sections";
import { PALETTE } from "@/lib/brand-tokens";
import { siteOpenGraph } from "@/components/site/blocks";
import SiteShell from "@/components/site/SiteShell";

const description = `Minigolf en ${BRAND.city} para jugar con amigos, pareja o familia. Precios, promociones, eventos y cómo llegar. Reserva en línea y te confirmamos por WhatsApp.`;

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: `Pit Stop Mini Golf | Minigolf en ${BRAND.city}`,
    template: "%s | Pit Stop Mini Golf",
  },
  description,
  alternates: { canonical: "/" },
  openGraph: { ...siteOpenGraph, title: "Pit Stop Mini Golf", description, url: "/" },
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
    <html lang="es">
      <body>
        {/* el parque 3D y la barra viven aquí, así no se reinician al navegar */}
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
