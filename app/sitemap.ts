import type { MetadataRoute } from "next";
import { BRAND, SECTIONS } from "@/content/sections";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: BRAND.url }, ...SECTIONS.map((s) => ({ url: `${BRAND.url}${s.href}` }))];
}
