import { PRECIOS } from "@/content/sections";
import { Paragraphs, PriceTable, ReserveButton, Split, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("precios");

export default function PreciosPage() {
  return (
    <Split
      main={
        <>
          <Paragraphs items={PRECIOS.body} />
          <h2>Promociones</h2>
          <ul className="cards">
            {PRECIOS.promos.map((p, i) => (
              <li key={i} className="card">
                <h3>{p.name}</h3>
                <p>{p.detail}</p>
              </li>
            ))}
          </ul>
        </>
      }
      aside={
        <>
          <PriceTable title="Precios por persona" items={PRECIOS.prices} />
          <ReserveButton />
        </>
      }
    />
  );
}
