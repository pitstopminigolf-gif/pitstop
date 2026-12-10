import { PRECIOS } from "@/content/sections";
import { Facts, Paragraphs, ReserveButton, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("precios");

export default function PreciosPage() {
  return (
    <>
      <Paragraphs items={PRECIOS.body} />
      <h2>Precios por persona</h2>
      <Facts items={PRECIOS.prices} />
      <h2>Promos</h2>
      <ul className="cards">
        {PRECIOS.promos.map((p, i) => (
          <li key={i}>
            <h3>{p.name}</h3>
            <p>{p.detail}</p>
          </li>
        ))}
      </ul>
      <div className="actions">
        <ReserveButton />
      </div>
    </>
  );
}
