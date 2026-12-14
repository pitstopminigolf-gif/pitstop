import { sectionMetadata } from "@/components/site/blocks";
import { ReservaForm } from "@/components/site/forms";

export const metadata = sectionMetadata("reservar");

export default function ReservarPage() {
  return <ReservaForm />;
}
