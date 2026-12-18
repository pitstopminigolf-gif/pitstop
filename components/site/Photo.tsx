import Image from "next/image";
import { LOGO_ICON } from "@/content/sections";
import { assetExists } from "@/lib/assets";

/** Foto 4:3 (next/image). Si el archivo todavía no existe en /public, un marco crema con el ícono de marca. */
export default function Photo({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  return (
    <div className="photo">
      {assetExists(src) ? (
        <Image src={src} alt={alt} fill sizes={sizes} />
      ) : (
        <div className="photo-empty" role="img" aria-label={`Foto pendiente: ${alt}`}>
          <img src={LOGO_ICON} alt="" width={68} height={72} loading="lazy" />
        </div>
      )}
    </div>
  );
}
