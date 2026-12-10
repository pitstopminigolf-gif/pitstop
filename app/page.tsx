import { BRAND } from "@/content/sections";

// "/" es solo el parque (vive en el layout raíz). El titular queda para buscadores y lectores de pantalla.
export default function Home() {
  return (
    <h1 className="sr-only">
      {BRAND.name} {BRAND.tagline} en {BRAND.city}
    </h1>
  );
}
