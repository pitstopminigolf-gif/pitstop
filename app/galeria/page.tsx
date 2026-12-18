import { GALERIA, sectionById } from "@/content/sections";
import { sectionMetadata } from "@/lib/metadata";
import { CtaBand, GalleryGrid, PageHero, Section } from "@/components/site/blocks";

export const metadata = sectionMetadata("galeria");

export default function GaleriaPage() {
  const { eyebrow, title, intro } = sectionById("galeria");
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} tone="black" />
      <Section tone="cream">
        <GalleryGrid photos={GALERIA.photos} />
      </Section>
      <CtaBand />
    </>
  );
}
