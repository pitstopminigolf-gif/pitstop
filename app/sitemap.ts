import type { MetadataRoute } from "next";
import { BRAND } from "@/content/sections";

// Solo la landing: el aviso de privacidad lleva noindex mientras falten los datos legales (lib/metadata.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: BRAND.url }];
}
