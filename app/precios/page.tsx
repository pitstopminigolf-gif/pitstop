import { PRECIOS, sectionById } from "@/content/sections";
import { sectionMetadata } from "@/lib/metadata";
import { CtaBand, PageHero, PriceGrid, PromoList, Section } from "@/components/site/blocks";

export const metadata = sectionMetadata("precios");

export default function PreciosPage() {
  const { eyebrow, title, intro } = sectionById("precios");
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} tone="black" />
      <Section tone="cream">
        <h2 className="sr-only">Precios por persona</h2>
        <PriceGrid />
        <h2 className="title-sub">{PRECIOS.promosTitle}</h2>
        <PromoList />
      </Section>
      <CtaBand />
    </>
  );
}
