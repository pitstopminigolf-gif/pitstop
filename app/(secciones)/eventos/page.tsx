import { EVENTOS } from "@/content/sections";
import { Facts, Paragraphs, ReserveButton, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("eventos");

export default function EventosPage() {
  return (
    <>
      <Paragraphs items={EVENTOS.body} />
      <ul className="cards">
        {EVENTOS.kinds.map((k) => (
          <li key={k.name}>
            <h2>{k.name}</h2>
            <p>{k.detail}</p>
          </li>
        ))}
      </ul>
      <Facts items={EVENTOS.facts} />
      <div className="actions">
        <ReserveButton label="Cotizar un evento" />
      </div>
    </>
  );
}
