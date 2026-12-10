import { RESERVAR } from "@/content/sections";
import { Paragraphs, sectionMetadata } from "@/components/site/blocks";
import { ReservaForm } from "@/components/site/forms";

export const metadata = sectionMetadata("reservar");

export default function ReservarPage() {
  return (
    <>
      <Paragraphs items={RESERVAR.body} />
      <ReservaForm />
    </>
  );
}
