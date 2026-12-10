// Piezas de contenido que comparten las páginas (se renderizan en servidor).
import { BRAND, sectionById, type Fact, type SectionId } from "@/content/sections";
import type { Metadata } from "next";

const OG = { siteName: "Pitstop Minigolf", locale: "es_MX", type: "website" as const };

export function sectionMetadata(id: SectionId): Metadata {
  const s = sectionById(id);
  return {
    title: s.metaTitle,
    description: s.metaDescription,
    alternates: { canonical: s.href },
    openGraph: { ...OG, title: `${s.metaTitle} | Pitstop Minigolf`, description: s.metaDescription, url: s.href },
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

export function ReserveButton({ label = "Reservar por WhatsApp" }: { label?: string }) {
  return (
    <a className="btn btn-red" href={BRAND.whatsapp} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}
