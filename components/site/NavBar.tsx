"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOGO, LOGO_ICON, NAV } from "@/content/sections";

export const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export default function NavBar({ menuOpen, setMenuOpen }: { menuOpen: boolean; setMenuOpen: (open: boolean) => void }) {
  const pathname = usePathname();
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

  const close = () => setMenuOpen(false);
  const links = (className: string) => (
    <ul className={className}>
      {NAV.map((l) => (
        <li key={l.href}>
          <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} onClick={close}>
            {l.label}
            {l.badge && <span className="nav-badge">{l.badge}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <header className="nav">
        <Link href="/" className="nav-logo" onClick={close}>
          {/* logo oficial; en celulares de menos de 380px solo el ícono (bandera + green), recortado del mismo SVG */}
          <picture>
            <source media="(max-width: 379.98px)" srcSet={LOGO_ICON} width={30} height={32} />
            <img src={LOGO} alt="Pit Stop Mini Golf" width={179} height={40} fetchPriority="high" decoding="async" />
          </picture>
        </Link>

        <nav className="nav-main" aria-label="Principal">
          {links("nav-links")}
        </nav>

        <div className="nav-actions">
          <Link href="/reservar" className="btn btn-primary nav-cta" aria-current={pathname === "/reservar" ? "page" : undefined} onClick={close}>
            Reservar
          </Link>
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
              <CloseIcon />
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <div id="menu-movil" ref={menu} className="mobile-menu" hidden={!menuOpen}>
        <nav aria-label="Principal (menú)">{links("mobile-links")}</nav>
        <Link href="/reservar" className="btn btn-primary btn-block" onClick={close}>
          Reserva ahora
        </Link>
      </div>
    </>
  );
}
