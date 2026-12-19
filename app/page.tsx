import {
  BRAND,
  EVENTOS,
  GALERIA,
  JUEGA_HEAD,
  LOGO,
  NOSOTROS,
  PRECIOS,
  RESERVAR_HEAD,
  RESERVE_LINK,
  sectionById,
} from "@/content/sections";
import Link from "next/link";
import { homeMetadata } from "@/lib/metadata";
import IconBanderaGreenPs from "@/components/brand/icons/IconBanderaGreenPs";
import IconGreenPutter from "@/components/brand/icons/IconGreenPutter";
import PuttAnimation from "@/components/brand/PuttAnimation";
import GameLauncher from "@/components/site/GameLauncher";
import Hero from "@/components/site/Hero";
import Photo from "@/components/site/Photo";
import {
  Directions,
  Facts,
  GalleryGrid,
  InfoStrip,
  PackageCard,
  Paragraphs,
  PriceGrid,
  PromoList,
  Section,
  SectionHead,
} from "@/components/site/blocks";
import { ReservaForm } from "@/components/site/forms";

export const metadata = homeMetadata;

// TODO: agregar telephone, streetAddress, openingHours y priceRange cuando el cliente confirme los datos.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "EntertainmentBusiness",
  name: "Pit Stop Mini Golf",
  url: BRAND.url,
  logo: `${BRAND.url}${LOGO}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Santiago",
    addressRegion: "Nuevo León",
    addressCountry: "MX",
  },
};

/** Eyebrow, título e intro de una sección, tal como están en content/sections.ts. */
const head = (id: Parameters<typeof sectionById>[0]) => {
  const { eyebrow, title, intro } = sectionById(id);
  return { eyebrow, title, intro };
};

// Toda la información del sitio vive aquí: cada sección es un ancla del menú.
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero />
      <InfoStrip />

      <Section tone="cream" id="precios" head={head("precios")}>
        <PriceGrid />
        <h3 className="title-sub">{PRECIOS.promosTitle}</h3>
        <PromoList />
      </Section>

      <Section tone="green" id="eventos" head={head("eventos")}>
        <ul className="packages">
          {EVENTOS.kinds.map((k) => (
            <PackageCard key={k.name} {...k} />
          ))}
        </ul>
        <Facts items={EVENTOS.facts} label="Datos de los eventos" />
        <div className="actions">
          <Link className="btn btn-primary" href={RESERVE_LINK.href}>
            {EVENTOS.cta}
          </Link>
        </div>
      </Section>

      <Section tone="cream" id="nosotros" head={head("nosotros")}>
        <div className="two-col is-centered">
          <Photo {...NOSOTROS.image} sizes="(max-width: 899px) 100vw, 560px" />
          <div className="prose">
            <Paragraphs items={NOSOTROS.body} />
            <h3>{NOSOTROS.pista.title}</h3>
            <Paragraphs items={NOSOTROS.pista.body} />
          </div>
        </div>
        <Facts items={NOSOTROS.facts} label="Datos de la visita" />
      </Section>

      <Section tone="sand" id="galeria" head={head("galeria")}>
        <GalleryGrid photos={GALERIA.photos} />
      </Section>

      <section id="juega" className="tone-black" aria-labelledby="juega-titulo">
        <div className="checkered" aria-hidden="true" />
        <div className="section">
          <div className="container game-banner-row">
            <div>
              <SectionHead {...JUEGA_HEAD} id="juega-titulo" />
              <GameLauncher />
            </div>
            <PuttAnimation>
              <IconGreenPutter width={320} />
            </PuttAnimation>
          </div>
        </div>
        <div className="checkered" aria-hidden="true" />
      </section>

      <Section tone="cream" id="reservar" head={{ ...RESERVAR_HEAD, icon: <IconBanderaGreenPs width={64} /> }} className="form-section">
        <ReservaForm />
      </Section>

      <Section tone="sand" id="como-llegar" head={head("como-llegar")}>
        <Directions />
      </Section>
    </>
  );
}
