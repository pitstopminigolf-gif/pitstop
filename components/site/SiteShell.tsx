"use client";

// Marco de todas las páginas: header, contenido, footer y botón flotante de WhatsApp.

import { useEffect, useState } from "react";
import { rememberUtm } from "@/lib/lead-client";
import { lockScroll, scrollToTarget } from "@/lib/scroll";
import NavBar from "./NavBar";
import { WhatsAppFab } from "./forms";

/**
 * Links a una sección de la página actual (o al inicio, sin hash): scroll suave sin pasar por el router.
 * Next no hace scroll si la URL no cambia, y salta sin animación si cambia ?tipo=.
 * Desde otra página no interviene: navega Next.
 */
function followAnchor(e: MouseEvent) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href^='/']");
  if (!link || link.pathname !== location.pathname) return;
  const section = link.hash ? document.getElementById(link.hash.slice(1)) : null;
  if (link.hash && !section) return;
  e.preventDefault(); // el onClick del link sí corre (p. ej. cerrar el menú)
  if (link.href !== location.href) history.pushState(null, "", link.href);
  // en el siguiente cuadro: el menú de celular ya se cerró y la página ya puede hacer scroll
  requestAnimationFrame(() => {
    if (section) {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
    scrollToTarget(section);
  });
}

export default function SiteShell({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // utm_* de la URL de llegada: se adjuntan a los leads aunque el visitante navegue
  useEffect(rememberUtm, []);

  useEffect(() => {
    document.addEventListener("click", followAnchor, true);
    return () => document.removeEventListener("click", followAnchor, true);
  }, []);

  // con el menú abierto: Esc lo cierra y la página de atrás no hace scroll
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const unlock = lockScroll();
    root.classList.add("menu-open");
    window.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("menu-open");
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <NavBar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <div className="page" inert={menuOpen}>
        <main id="contenido" tabIndex={-1}>
          {children}
        </main>
        {footer}
      </div>
      <WhatsAppFab hidden={menuOpen} />
    </>
  );
}
