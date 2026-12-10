import { NOSOTROS } from "@/content/sections";
import { Facts, Paragraphs, ReserveButton, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("nosotros");

export default function NosotrosPage() {
  return (
    <>
      <Paragraphs items={NOSOTROS.body} />
      <Facts items={NOSOTROS.facts} />
      <h2>{NOSOTROS.pista.title}</h2>
      <Paragraphs items={NOSOTROS.pista.body} />
      <Facts items={NOSOTROS.pista.facts} />
      <div className="actions">
        <ReserveButton />
      </div>
    </>
  );
}
