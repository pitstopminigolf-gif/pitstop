import { EVENTOS } from "@/content/sections";
import { Facts, Paragraphs, ReserveButton, Split, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("eventos");

export default function EventosPage() {
  return (
    <Split
      main={
        <>
          <Paragraphs items={EVENTOS.body} />
          <h2>Paquetes</h2>
          <ul className="cards">
            {EVENTOS.kinds.map((k) => (
              <li key={k.name} className="card">
                <h3>{k.name}</h3>
                <p>{k.detail}</p>
              </li>
            ))}
          </ul>
        </>
      }
      aside={
        <>
          <Facts items={EVENTOS.facts} label="Datos de los eventos" />
          <ReserveButton label="Cotizar evento" href="/reservar?tipo=evento" />
        </>
      }
    />
  );
}
