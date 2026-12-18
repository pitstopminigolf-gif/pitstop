import { pageById } from "@/content/sections";
import { sectionMetadata } from "@/lib/metadata";
import { PageHero, Section } from "@/components/site/blocks";
import { ReservaForm } from "@/components/site/forms";

export const metadata = sectionMetadata("reservar");

export default function ReservarPage() {
  const { eyebrow, title, intro } = pageById("reservar");
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} short />
      <Section tone="cream" className="form-section">
        <ReservaForm />
      </Section>
    </>
  );
}
