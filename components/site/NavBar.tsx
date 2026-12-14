"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOGO, LOGO_ICON, SECTIONS } from "@/content/sections";
import { setMuted, sfx } from "@/lib/sound";

export default function NavBar({ menuOpen, setMenuOpen }: { menuOpen: boolean; setMenuOpen: (open: boolean) => void }) {
  const pathname = usePathname();
  const [muted, setMutedState] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // al abrir, el foco va al primer link; al cerrar, regresa al botón del menú
  useEffect(() => {
    if (menuOpen) menu.current?.querySelector<HTMLElement>("a")?.focus();
    else if (wasOpen.current) burger.current?.focus();
    wasOpen.current = menuOpen;
  }, [menuOpen]);

  // si la pantalla crece a escritorio, el menú de celular se cierra
  useEffect(() => {
    if (!menuOpen) return;
    const mq = window.matchMedia("(min-width: 1000px)");
    const onChange = () => mq.matches && setMenuOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [menuOpen, setMenuOpen]);

  const toggleSound = () => {
    sfx.unlock();
    setMuted(!muted);
    setMutedState(!muted);
  };
  const soundIcon = muted ? (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 9l5 6M21 9l-5 6" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /></svg>
  );

  const links = (className: string) => (
    <ul className={className}>
      {SECTIONS.map((s) => (
        <li key={s.id}>
          <Link href={s.href} aria-current={pathname === s.href ? "page" : undefined} onClick={() => setMenuOpen(false)}>
            {s.navLabel}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <header className="nav">
        <Link href="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
          {/* logo oficial; en celulares de menos de 380px solo el ícono (bandera + green), recortado del mismo SVG */}
          <picture>
            <source media="(max-width: 379.98px)" srcSet={LOGO_ICON} width={34} height={36} />
            <img src={LOGO} alt="Pit Stop Mini Golf" width={197} height={44} fetchPriority="high" decoding="async" />
          </picture>
        </Link>

        <nav className="nav-main" aria-label="Principal">
          {links("nav-links")}
        </nav>

        <div className="nav-actions">
          <Link
            href="/reservar"
            className="btn btn-red nav-cta"
            aria-current={pathname === "/reservar" ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Reservar
          </Link>
          <button
            type="button"
            className="icon-btn nav-sound"
            onClick={toggleSound}
            aria-pressed={muted}
            aria-label={muted ? "Activar sonido" : "Silenciar"}
          >
            {soundIcon}
          </button>
          <button
            ref={burger}
            type="button"
            className="icon-btn nav-burger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            )}
          </button>
        </div>
      </header>

      <div id="menu-movil" ref={menu} className="mobile-menu" hidden={!menuOpen}>
        <nav aria-label="Principal (menú)">{links("mobile-links")}</nav>
        {/* en celular el botón de sonido vive aquí: en el header no cabe junto al logo completo */}
        <button type="button" className="menu-sound" onClick={toggleSound} aria-pressed={muted}>
          {soundIcon}
          {muted ? "Activar sonido" : "Silenciar"}
        </button>
      </div>
    </>
  );
}
