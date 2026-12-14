import { BRAND, COMO_LLEGAR, directionsUrl } from "@/content/sections";
import { Facts, Split, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("como-llegar");

export default function ComoLlegarPage() {
  return (
    <Split
      main={<Facts items={COMO_LLEGAR.facts} label="Dirección y horarios" />}
      aside={
        <>
          <div className="map-frame">
            {BRAND.mapsEmbedUrl ? (
              <iframe
                src={BRAND.mapsEmbedUrl}
                title="Mapa de Pit Stop Mini Golf en Google Maps"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="frame-empty">
                <span>[Mapa de Google: pegar el enlace de inserción en BRAND.mapsEmbedUrl]</span>
              </div>
            )}
          </div>
          <a className="btn btn-secondary btn-block" href={directionsUrl} target="_blank" rel="noopener noreferrer">
            {COMO_LLEGAR.mapsButton}
          </a>
        </>
      }
    />
  );
}
