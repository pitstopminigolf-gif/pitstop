import Link from "next/link";
import { EVENTOS, sectionById } from "@/content/sections";
import { sectionMetadata } from "@/lib/metadata";
import { CtaBand, Facts, PackageCard, PageHero, Section } from "@/components/site/blocks";

export const metadata = sectionMetadata("eventos");

export default function EventosPage() {
  const { eyebrow, title, intro } = sectionById("eventos");
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} />
      <Section tone="cream">
        <h2 className="sr-only">Tipos de evento</h2>
        <ul className="packages">
          {EVENTOS.kinds.map((k) => (
            <PackageCard key={k.name} {...k} />
          ))}
        </ul>
        <Facts items={EVENTOS.facts} label="Datos de los eventos" />
        <div className="actions">
          <Link className="btn btn-primary" href="/reservar">
            {EVENTOS.cta}
          </Link>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
