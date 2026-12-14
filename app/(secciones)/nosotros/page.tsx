import { NOSOTROS } from "@/content/sections";
import { Facts, Paragraphs, ReserveButton, Split, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("nosotros");

export default function NosotrosPage() {
  return (
    <Split
      main={
        <>
          <Paragraphs items={NOSOTROS.body} />
          <h2>{NOSOTROS.pista.title}</h2>
          <Paragraphs items={NOSOTROS.pista.body} />
          <Facts items={NOSOTROS.pista.facts} label="El campo" />
        </>
      }
      aside={
        <>
          <Facts items={NOSOTROS.facts} label="Datos de la visita" />
          <ReserveButton />
        </>
      }
    />
  );
}
