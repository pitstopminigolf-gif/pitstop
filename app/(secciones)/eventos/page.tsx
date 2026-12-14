import Link from "next/link";
import { EVENTOS } from "@/content/sections";
import { Facts, ReserveButton, Split, sectionMetadata } from "@/components/site/blocks";

export const metadata = sectionMetadata("eventos");

export default function EventosPage() {
  return (
    <Split
      main={
        <ul className="cards">
          {EVENTOS.kinds.map((k) => (
            <li key={k.name} className="card card-action">
              <div>
                <h3>{k.name}</h3>
                <p>{k.detail}</p>
              </div>
              <Link className="btn btn-secondary" href={k.href}>
                {k.cta}
              </Link>
            </li>
          ))}
        </ul>
      }
      aside={
        <>
          <Facts items={EVENTOS.facts} label="Datos de los eventos" />
          <ReserveButton label={EVENTOS.cta} />
        </>
      }
    />
  );
}
