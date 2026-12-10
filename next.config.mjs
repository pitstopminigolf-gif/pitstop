/** @type {import('next').NextConfig} */
const nextConfig = {
  // STATIC_EXPORT=1 genera una versión estática (sin API) para vistas previas.
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  // en la vista previa estática las rutas de recursos son relativas
  assetPrefix: process.env.STATIC_EXPORT ? "." : undefined,
  // la exportación estática no tiene optimizador de imágenes
  images: { unoptimized: !!process.env.STATIC_EXPORT },
};
export default nextConfig;
