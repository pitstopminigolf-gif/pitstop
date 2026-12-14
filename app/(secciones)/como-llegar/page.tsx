import { BRAND, COMO_LLEGAR, directionsUrl } from "@/content/sections";
import { Facts, ReserveButton, Split, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("como-llegar");

export default function ComoLlegarPage() {
  return (
    <Split
      main={
        <>
          <h2>Dirección</h2>
          <address>{BRAND.address}</address>
          <p className="muted">{COMO_LLEGAR.reference}</p>
          <h2>Horarios</h2>
          <Facts items={COMO_LLEGAR.hours} label="Horarios" />
          <ReserveButton />
        </>
      }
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
            Abrir en Google Maps
          </a>
        </>
      }
    />
  );
}
