import type { MetadataRoute } from "next";
import { BRAND, PAGES, SECTIONS } from "@/content/sections";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: BRAND.url }, ...[...SECTIONS, ...PAGES].map((s) => ({ url: `${BRAND.url}${s.href}` }))];
}
