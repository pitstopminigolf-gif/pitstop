import Image from "next/image";
import { GALERIA } from "@/content/sections";
import { sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("galeria");

export default function GaleriaPage() {
  return (
    <ul className="gallery">
      {GALERIA.photos.map((ph, i) => (
        <li key={i}>
          <figure>
            {ph.src ? (
              <Image src={ph.src} alt={ph.alt} fill sizes="(max-width: 759px) 100vw, (max-width: 999px) 50vw, 340px" />
            ) : (
              <div className="frame-empty" role="img" aria-label={ph.alt}>
                <span aria-hidden="true">{ph.alt}</span>
              </div>
            )}
          </figure>
        </li>
      ))}
    </ul>
  );
}
