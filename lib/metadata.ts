import type { Metadata } from "next";
import { AVISO, BRAND, HOME } from "@/content/sections";
import { assetExists } from "./assets";

// si el cliente sube og-default.jpg se usa esa; si no, la que genera app/opengraph-image.tsx
const OG_JPG = "/assets/og/og-default.jpg";
const image = {
  url: assetExists(OG_JPG) ? OG_JPG : "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Pit Stop Mini Golf: minigolf en Santiago, N.L.",
};

const social = (title: string, description: string, url: string): Metadata => ({
  description,
  alternates: { canonical: url },
  openGraph: { siteName: "Pit Stop Mini Golf", locale: "es_MX", type: "website", title, description, url, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
});

export const homeMetadata: Metadata = {
  title: { absolute: `Pit Stop Mini Golf | Minigolf en ${BRAND.city}` },
  ...social("Pit Stop Mini Golf", HOME.metaDescription, "/"),
};

export const avisoMetadata: Metadata = {
  title: { absolute: AVISO.metaTitle },
  ...social(AVISO.metaTitle, AVISO.metaDescription, "/aviso-de-privacidad"),
  // TODO: quitar el noindex (y agregar la página a app/sitemap.ts) cuando el aviso tenga los datos legales reales
  robots: { index: false, follow: true },
};
