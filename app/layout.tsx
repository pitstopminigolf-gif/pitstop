import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/wdth.css";
import "./globals.css";
import { BRAND } from "@/content/sections";
import { siteOpenGraph } from "@/components/site/blocks";
import SiteShell from "@/components/site/SiteShell";

const description = `Minigolf en ${BRAND.city} para jugar con amigos, pareja o familia. Precios, promos, eventos y cómo llegar. Haz una parada y juega.`;

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: `Pitstop Minigolf | Minigolf en ${BRAND.city}`,
    template: "%s | Pitstop Minigolf",
  },
  description,
  alternates: { canonical: "/" },
  openGraph: { ...siteOpenGraph, title: "Pitstop Minigolf", description, url: "/" },
};

export const viewport: Viewport = {
  themeColor: "#262A33",
  width: "device-width",
  initialScale: 1,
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
