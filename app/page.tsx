import Link from "next/link";
import { BRAND, EVENTOS, GALERIA, HOME, LOGO, LOGO_ICON, NOSOTROS, pageById, sectionById } from "@/content/sections";
import { homeMetadata } from "@/lib/metadata";
import Hero from "@/components/site/Hero";
import Photo from "@/components/site/Photo";
import {
  CtaBand,
  Directions,
  Facts,
  GalleryGrid,
  InfoStrip,
  PackageCard,
  PriceGrid,
  PromoList,
  Section,
  SectionHead,
} from "@/components/site/blocks";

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

export default function Home() {
  const juega = pageById("juega");
  const { links } = HOME;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero />
      <InfoStrip />

      <Section tone="cream" id="precios" head={head("precios")}>
        <PriceGrid />
        <PromoList />
        <Link className="more-link" href="/precios">
          {links.precios}
        </Link>
      </Section>

      <Section tone="green" id="eventos" head={head("eventos")}>
        <ul className="packages">
          {EVENTOS.kinds.map((k) => (
            <PackageCard key={k.name} {...k} />
          ))}
        </ul>
        <Facts items={EVENTOS.facts} label="Datos de los eventos" />
      </Section>

      <Section tone="cream">
        <div className="two-col is-centered">
          <Photo {...NOSOTROS.image} sizes="(max-width: 899px) 100vw, 560px" />
          <div>
            <SectionHead {...head("nosotros")} intro={HOME.nosotros} />
            <Link className="more-link" href="/nosotros">
              {links.nosotros}
            </Link>
          </div>
        </div>
      </Section>

      <Section tone="sand" id="galeria" head={{ ...head("galeria"), intro: undefined }}>
        <GalleryGrid photos={GALERIA.photos.slice(0, 6)} />
        <Link className="more-link" href="/galeria">
          {links.galeria}
        </Link>
      </Section>

      <div className="game-banner">
        <div className="checkered" aria-hidden="true" />
        <Section tone="black">
          <div className="game-banner-row">
            <div>
              <SectionHead eyebrow={juega.eyebrow} title={juega.title} intro={juega.intro} />
              <Link className="btn btn-primary" href="/juega">
                {links.juega}
              </Link>
            </div>
            <img src={LOGO_ICON} alt="" width={227} height={240} loading="lazy" />
          </div>
        </Section>
        <div className="checkered" aria-hidden="true" />
      </div>

      <Section tone="cream" id="como-llegar" head={head("como-llegar")}>
        <Directions />
      </Section>

      <CtaBand />
    </>
  );
}
