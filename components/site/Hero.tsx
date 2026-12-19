import Image from "next/image";
import Link from "next/link";
import { HOME, RESERVE_LINK } from "@/content/sections";
import { assetExists } from "@/lib/assets";
import HeroVideo from "./HeroVideo";

const POSTER = "/assets/video/hero-poster.jpg";
const VIDEO = "/assets/video/hero.mp4";
const VIDEO_SM = "/assets/video/hero-mobile.mp4";
const ifExists = (src: string) => (assetExists(src) ? src : undefined);

/** Primera pantalla del home: video del lugar. Sin archivos todavía, fondo provisional verde → negro (CSS). */
export default function Hero() {
  const { eyebrow, title, text, ctaEvents } = HOME.hero;
  const poster = ifExists(POSTER);
  const desktop = ifExists(VIDEO);
  const mobile = ifExists(VIDEO_SM);
  return (
    <section className="hero" aria-labelledby="hero-titulo">
      <div className="hero-media" aria-hidden="true">
        {/* el póster va como imagen normal: pinta de inmediato (LCP) y es lo único con movimiento reducido */}
        {poster && <Image src={poster} alt="" fill sizes="100vw" preload fetchPriority="high" />}
        {(desktop || mobile) && <HeroVideo desktop={desktop} mobile={mobile} poster={poster} />}
      </div>
      <div className="container hero-content">
        <p className="hero-eyebrow">{eyebrow}</p>
        <h1 id="hero-titulo">{title}</h1>
        <p className="hero-text">{text}</p>
        <div className="actions">
          <Link className="btn btn-primary" href={RESERVE_LINK.href}>
            {RESERVE_LINK.label}
          </Link>
          <Link className="btn btn-outline" href="/#eventos">
            {ctaEvents}
          </Link>
        </div>
      </div>
    </section>
  );
}
