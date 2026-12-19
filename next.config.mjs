// Las páginas de antes ahora son secciones de la landing.
const sections = ["precios", "eventos", "nosotros", "galeria", "como-llegar", "reservar"];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 301; los parámetros (?tipo=, utm_*) se conservan
  redirects: async () => [
    ...sections.map((s) => ({ source: `/${s}`, destination: `/#${s}`, statusCode: 301 })),
    { source: "/juega", destination: "/#jugar", statusCode: 301 },
  ],
};
export default nextConfig;
