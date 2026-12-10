// Piezas de contenido que comparten las páginas (se renderizan en servidor).
import Link from "next/link";
import { pageById, sectionById, type Fact, type PageId, type SectionId } from "@/content/sections";
import type { Metadata } from "next";

const OG = { siteName: "Pit Stop Mini Golf", locale: "es_MX", type: "website" as const };

export function sectionMetadata(id: SectionId | PageId): Metadata {
  const s = id === "reservar" || id === "aviso-de-privacidad" ? pageById(id) : sectionById(id);
  return {
    title: s.metaTitle,
    description: s.metaDescription,
    alternates: { canonical: s.href },
    openGraph: { ...OG, title: `${s.metaTitle} | Pit Stop Mini Golf`, description: s.metaDescription, url: s.href },
  };
}

export const siteOpenGraph = OG;

export function Paragraphs({ items }: { items: string[] }) {
  return items.map((t, i) => <p key={i}>{t}</p>);
}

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

// todo contacto pasa por el formulario de /reservar antes de llegar a WhatsApp
export function ReserveButton({ label = "Reservar" }: { label?: string }) {
  return (
    <Link className="btn btn-red" href="/reservar">
      {label}
    </Link>
  );
}
