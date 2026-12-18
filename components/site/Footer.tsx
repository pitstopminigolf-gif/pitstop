import Link from "next/link";
import { BRAND, FOOTER, LOGO_ICON, NAV, SOCIAL } from "@/content/sections";
import { WhatsAppButton } from "./forms";

export default function Footer() {
  return (
    <footer className="footer tone-black">
      <div className="checkered" aria-hidden="true" />
      <div className="container footer-cols">
        <div className="footer-brand">
          <img src={LOGO_ICON} alt="" width={68} height={72} loading="lazy" />
          <p>
            <strong>
              {BRAND.name} {BRAND.tagline}
            </strong>
            {BRAND.city}
          </p>
        </div>
        <nav aria-label="Pie de página">
          <h2>Navegación</h2>
          <ul className="footer-nav">
            {[{ href: "/", label: "Inicio" }, ...NAV, { href: "/reservar", label: "Reservar" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Contacto</h2>
          <WhatsAppButton label={FOOTER.whatsapp} />
          <ul className="footer-social">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a href={s.href}>{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container footer-legal">
        <p>{FOOTER.copyright}</p>
        <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>
      </div>
    </footer>
  );
}
