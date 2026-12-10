import { BRAND, COMO_LLEGAR, directionsUrl } from "@/content/sections";
import { Facts, Paragraphs, ReserveButton, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("como-llegar");

export default function ComoLlegarPage() {
  return (
    <>
      <Paragraphs items={COMO_LLEGAR.body} />
      <h2>Dirección</h2>
      <address>{BRAND.address}</address>
      <h2>Horarios</h2>
      <Facts items={COMO_LLEGAR.hours} />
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
      <div className="actions">
        <a className="btn btn-ink" href={directionsUrl} target="_blank" rel="noopener noreferrer">
          Cómo llegar
        </a>
        <ReserveButton />
      </div>
    </>
  );
}
