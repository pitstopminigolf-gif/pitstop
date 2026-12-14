// Piezas de contenido que comparten las páginas (se renderizan en servidor).
import Link from "next/link";
import { pageById, sectionById, type Fact, type PageId, type SectionId } from "@/content/sections";
import type { Metadata } from "next";

const OG = { siteName: "Pit Stop Mini Golf", locale: "es_MX", type: "website" as const };

export function sectionMetadata(id: SectionId | PageId): Metadata {
  const s = id === "reservar" || id === "aviso-de-privacidad" ? pageById(id) : sectionById(id);
  return {
    title: { absolute: s.metaTitle }, // ya trae "| Pit Stop Mini Golf"
    description: s.metaDescription,
    alternates: { canonical: s.href },
    openGraph: { ...OG, title: s.metaTitle, description: s.metaDescription, url: s.href },
  };
}

export const siteOpenGraph = OG;

export function Paragraphs({ items }: { items: string[] }) {
  return items.map((t, i) => <p key={i}>{t}</p>);
}

/** Tarjetas de datos: fondo crema-200, etiqueta chica y valor grande. */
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

/** Tabla de precios dentro de una tarjeta; cada precio puede llevar una nota debajo. */
export function PriceTable({ items, label }: { items: Fact[]; label: string }) {
  return (
    <dl className="card price-table" aria-label={label}>
      {items.map((f, i) => (
        <div key={i}>
          <dt>
            {f.label}
            {f.note && <span className="price-note">{f.note}</span>}
          </dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Contenido a la izquierda y columna lateral de 340px a la derecha (abajo en pantallas angostas). */
export function Split({ main, aside }: { main: React.ReactNode; aside: React.ReactNode }) {
  return (
    <div className="split">
      <div className="split-main">{main}</div>
      <aside className="split-aside">{aside}</aside>
    </div>
  );
}

// todo contacto pasa por el formulario de /reservar antes de llegar a WhatsApp
export function ReserveButton({ label = "Reserva ahora", href = "/reservar" }: { label?: string; href?: string }) {
  return (
    <Link className="btn btn-primary btn-block" href={href}>
      {label}
    </Link>
  );
}
