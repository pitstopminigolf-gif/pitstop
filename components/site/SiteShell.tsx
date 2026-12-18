"use client";

// Marco de todas las páginas: header, contenido, footer y botón flotante de WhatsApp.

import { useEffect, useState } from "react";
import { rememberUtm } from "@/lib/lead-client";
import NavBar from "./NavBar";
import { WhatsAppFab } from "./forms";

export default function SiteShell({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // utm_* de la URL de llegada: se adjuntan a los leads aunque el visitante navegue
  useEffect(rememberUtm, []);

  // con el menú abierto: Esc lo cierra y la página de atrás no hace scroll
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    root.classList.add("menu-open");
    window.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("menu-open");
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
