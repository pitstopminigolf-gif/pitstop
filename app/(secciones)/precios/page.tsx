import { PRECIOS } from "@/content/sections";
import { PriceTable, ReserveButton, Split, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("precios");

export default function PreciosPage() {
  return (
    <Split
      main={
        <>
          <h2>{PRECIOS.promosTitle}</h2>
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
          <PriceTable label="Precios por persona" items={PRECIOS.prices} />
          <ReserveButton />
        </>
      }
    />
  );
}
