import { NOSOTROS, sectionById } from "@/content/sections";
import { sectionMetadata } from "@/lib/metadata";
import Photo from "@/components/site/Photo";
import { CtaBand, Facts, PageHero, Paragraphs, Section } from "@/components/site/blocks";

export const metadata = sectionMetadata("nosotros");

export default function NosotrosPage() {
  const { eyebrow, title, intro } = sectionById("nosotros");
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} />
      <Section tone="cream">
        <div className="two-col is-centered">
          <div className="prose">
            <Paragraphs items={NOSOTROS.body} />
            <h2>{NOSOTROS.pista.title}</h2>
            <Paragraphs items={NOSOTROS.pista.body} />
          </div>
          <Photo {...NOSOTROS.image} sizes="(max-width: 899px) 100vw, 560px" />
        </div>
        <Facts items={NOSOTROS.facts} label="Datos de la visita" />
      </Section>
      <CtaBand />
    </>
  );
}
