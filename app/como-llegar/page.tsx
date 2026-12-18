import { sectionById } from "@/content/sections";
import { sectionMetadata } from "@/lib/metadata";
import { CtaBand, Directions, PageHero, Section } from "@/components/site/blocks";

export const metadata = sectionMetadata("como-llegar");

export default function ComoLlegarPage() {
  const { eyebrow, title, intro } = sectionById("como-llegar");
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} />
      <Section tone="cream">
        <Directions />
      </Section>
      <CtaBand />
    </>
  );
}
