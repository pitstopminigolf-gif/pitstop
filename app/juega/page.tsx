import { pageById } from "@/content/sections";
import { sectionMetadata } from "@/lib/metadata";
import Game from "@/components/park/Game";

export const metadata = sectionMetadata("juega");

// El juego ocupa toda la pantalla; el título queda para buscadores y lectores de pantalla.
export default function JuegaPage() {
  const { eyebrow, title, intro } = pageById("juega");
  return (
    <>
      <div className="sr-only">
        <h1>
          {eyebrow}: {title}
        </h1>
        <p>{intro}</p>
      </div>
      <Game />
    </>
  );
}
