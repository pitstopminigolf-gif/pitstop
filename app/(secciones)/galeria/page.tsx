import Image from "next/image";
import { GALERIA } from "@/content/sections";
import { Paragraphs, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("galeria");

export default function GaleriaPage() {
  return (
    <>
      <Paragraphs items={GALERIA.body} />
      <ul className="gallery">
        {GALERIA.photos.map((ph, i) => (
          <li key={i}>
            <figure>
              {ph.src ? (
                <Image src={ph.src} alt={ph.alt} fill sizes="(max-width: 759px) 50vw, 200px" />
              ) : (
                <div className="frame-empty" role="img" aria-label={ph.alt}>
                  <span aria-hidden="true">{ph.alt}</span>
                </div>
              )}
            </figure>
          </li>
        ))}
      </ul>
    </>
  );
}
