// Piezas de las páginas y del home (se renderizan en servidor).
import Link from "next/link";
import {
  BRAND,
  COMO_LLEGAR,
  CTA_FINAL,
  HOME,
  LOGO_ICON,
  PRECIOS,
  directionsUrl,
  type EVENTOS,
  type Fact,
  type GALERIA,
} from "@/content/sections";
import Photo from "./Photo";
import TodayHours from "./TodayHours";

/** Fondo de una sección. Nunca dos seguidas del mismo tono. */
export type Tone = "cream" | "sand" | "green" | "black";

type Heading = { eyebrow: string; title: string; intro?: string };

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="eyebrow">
    <img src={LOGO_ICON} alt="" width={19} height={20} />
    {children}
  </p>
);

/** Encabezado de sección: eyebrow, título (h2) e intro. */
export function SectionHead({ eyebrow, title, intro, id }: Heading & { id?: string }) {
  return (
    <div className="section-head">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="title-display" id={id}>
        {title}
      </h2>
      {intro && <p className="intro">{intro}</p>}
    </div>
  );
}

/** Banda de página: fondo, contenedor y, si trae título, su encabezado. */
export function Section({
  tone,
  id,
  head,
  className = "",
  children,
}: {
  tone: Tone;
  id?: string;
  head?: Heading;
  className?: string;
  children?: React.ReactNode;
}) {
  const titleId = head && id ? `${id}-titulo` : undefined;
  return (
    <section className={`section tone-${tone} ${className}`} aria-labelledby={titleId}>
      <div className="container">
        {head && <SectionHead {...head} id={titleId} />}
        {children}
      </div>
    </section>
  );
}

/** Encabezado de las páginas internas (lleva el h1). */
export function PageHero({ eyebrow, title, intro, tone = "green", short }: Heading & { tone?: "green" | "black"; short?: boolean }) {
  return (
    <div className={`page-hero tone-${tone}${short ? " is-short" : ""}`}>
      <div className="container">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="title-display">{title}</h1>
        {intro && <p className="intro">{intro}</p>}
      </div>
    </div>
  );
}

export function Paragraphs({ items }: { items: string[] }) {
  return items.map((t, i) => <p key={i}>{t}</p>);
}

/** Tarjetas de datos: etiqueta chica y valor grande. */
export function Facts({ items, label }: { items: Fact[]; label?: string }) {
  return (
    <dl className="facts" aria-label={label}>
      {items.map((f, i) => (
        <div key={i}>
          <dt>{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function PriceCard({ label, value, note }: Fact) {
  return (
    <li className="card price-card">
      <h3>{label}</h3>
      <p className="price">{value}</p>
      {note && <p className="muted small">{note}</p>}
    </li>
  );
}

function PromoCard({ name, detail }: { name: string; detail: string }) {
  return (
    <li className="promo-card">
      <h3>{name}</h3>
      <p>{detail}</p>
    </li>
  );
}

export function PriceGrid() {
  return (
    <ul className="price-grid" aria-label="Precios por persona">
      {PRECIOS.prices.map((p) => (
        <PriceCard key={p.label} {...p} />
      ))}
    </ul>
  );
}

export function PromoList() {
  return (
    <ul className="promos" aria-label={PRECIOS.promosTitle}>
      {PRECIOS.promos.map((p) => (
        <PromoCard key={p.name} {...p} />
      ))}
    </ul>
  );
}

/** Paquete de evento: foto, título, texto y su botón (llega a /reservar con el tipo ya elegido). */
export function PackageCard({ name, detail, image, cta, href }: (typeof EVENTOS.kinds)[number]) {
  return (
    <li className="card package">
      <Photo {...image} sizes="(max-width: 759px) 100vw, 380px" />
      <div className="package-body">
        <h3 className="title-card">{name}</h3>
        <p>{detail}</p>
        <Link className="btn btn-primary" href={href}>
          {cta}
        </Link>
      </div>
    </li>
  );
}

export function GalleryGrid({ photos }: { photos: typeof GALERIA.photos }) {
  return (
    <ul className="gallery">
      {photos.map((ph) => (
        <li key={ph.src}>
          <Photo {...ph} sizes="(max-width: 999px) 50vw, 380px" />
        </li>
      ))}
    </ul>
  );
}

// íconos de línea de 24 × 24
const LineIcon = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" className="line-icon" aria-hidden="true">
    {children}
  </svg>
);

/** Franja negra del home: horario de hoy, precio y ubicación. */
export function InfoStrip() {
  const t = HOME.info;
  return (
    <section className="info-strip tone-black" aria-label="Información rápida">
      <div className="container">
        <dl>
          <div>
            <LineIcon>
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </LineIcon>
            <dt>{t.today}</dt>
            <dd>
              <TodayHours />
            </dd>
          </div>
          <div>
            <LineIcon>
              <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
              <path d="M13 5v2M13 17v2M13 11v2" />
            </LineIcon>
            <dt>{t.from}</dt>
            <dd>
              {t.fromValue} <span>{t.fromUnit}</span>
            </dd>
          </div>
          <div>
            <LineIcon>
              <path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </LineIcon>
            <dt>{t.where}</dt>
            <dd>
              {t.whereValue} <Link href="/como-llegar">Cómo llegar</Link>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

/** Dirección y horarios a un lado, mapa al otro. */
export function Directions() {
  return (
    <div className="two-col">
      <div>
        <Facts items={COMO_LLEGAR.facts} label="Dirección y horarios" />
        <div className="actions">
          <Link className="btn btn-primary" href="/reservar">
            {CTA_FINAL.button}
          </Link>
          <a className="btn btn-secondary" href={directionsUrl} target="_blank" rel="noopener noreferrer">
            {COMO_LLEGAR.mapsButton}
          </a>
        </div>
      </div>
      <div className="photo">
        {BRAND.mapsEmbedUrl ? (
          <iframe
            src={BRAND.mapsEmbedUrl}
            title="Mapa de Pit Stop Mini Golf en Google Maps"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          // TODO: pegar el enlace de inserción de Google Maps en BRAND.mapsEmbedUrl
          <div className="photo-empty">
            <img src={LOGO_ICON} alt="" width={68} height={72} loading="lazy" />
            <span>[Mapa de Google]</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** Franja roja de cierre con el CTA de reserva. */
export function CtaBand() {
  return (
    <section className="section cta-band" aria-labelledby="cta-titulo">
      <div className="container">
        <h2 className="title-display" id="cta-titulo">
          {CTA_FINAL.title}
        </h2>
        <p>{CTA_FINAL.text}</p>
        <Link className="btn btn-cream" href="/reservar">
          {CTA_FINAL.button}
        </Link>
      </div>
    </section>
  );
}
