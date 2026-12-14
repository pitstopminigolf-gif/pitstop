"use client";

// Marco de las páginas de sección: panel lateral en escritorio, hoja inferior en celular.
// Vive en el layout de (secciones), así que no se vuelve a montar al pasar de una sección a otra.

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HOLES } from "@/lib/holes";
import { LOGO, SECTIONS, pageOf, sectionIndexOf } from "@/content/sections";
import { SHEET_QUERY, wakePark } from "@/lib/viewport";
import { usePark } from "./SiteShell";

const CLOSE_DRAG = 110; // px hacia abajo para cerrar la hoja

export default function Panel({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const idx = sectionIndexOf(pathname);
  const section = SECTIONS[idx];
  const page = section ? undefined : pageOf(pathname); // reservar, aviso: panel sin green
  const info = section ?? page;
  const { hole, sunk, playHole, closePanel } = usePark();
  const panel = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // al pasar a otra sección: scroll arriba y foco en el titular
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    if (first.current) first.current = false;
    else heading.current?.focus({ preventScroll: true });
  }, [pathname]);

  // si el panel cambia de tamaño (la hoja se ajusta al contenido), la cámara vuelve a encuadrar el letrero
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const ro = new ResizeObserver(wakePark);
    ro.observe(el);
    el.addEventListener("animationend", wakePark);
    return () => {
      ro.disconnect();
      el.removeEventListener("animationend", wakePark);
    };
  }, []);

  // celular: deslizar la hoja hacia abajo la cierra
  useEffect(() => {
    const el = panel.current;
    const sc = scroller.current;
    if (!el || !sc) return;
    let y0 = 0;
    let dy = 0;
    let dragging = false;
    const start = (e: TouchEvent) => {
      if (!window.matchMedia(SHEET_QUERY).matches) return;
      const fromHandle = (e.target as HTMLElement).closest(".panel-head, .panel-grip");
      dragging = !!fromHandle || sc.scrollTop <= 0;
      y0 = e.touches[0].clientY;
      dy = 0;
    };
    const move = (e: TouchEvent) => {
      if (!dragging) return;
      dy = e.touches[0].clientY - y0;
      if (dy <= 0) {
        // hacia arriba: es scroll normal del contenido
        el.style.transform = "";
        if (!(e.target as HTMLElement).closest(".panel-head, .panel-grip")) dragging = false;
        return;
      }
      e.preventDefault();
      el.style.transition = "none";
      el.style.transform = `translateY(${dy}px)`;
    };
    const end = () => {
      if (!dragging) return;
      dragging = false;
      el.style.transition = "";
      if (dy > CLOSE_DRAG) {
        el.style.transform = "translateY(100%)";
        closePanel();
      } else el.style.transform = "";
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [closePanel]);

  if (!info) return null;
  const next = (idx + 1) % HOLES.length;

  return (
    <main ref={panel} className="panel" id="contenido" aria-labelledby="panel-title">
      <div className="panel-grip" aria-hidden="true" />
      <header className="panel-head">
        {section && (
          <span className="panel-num" aria-hidden="true">
            {section.hole}
          </span>
        )}
        <span className="panel-name">{info.name}</span>
        <Link href="/" className="panel-close" aria-label="Cerrar y volver al parque">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
      </header>
      <div ref={scroller} className="panel-scroll">
        <h1 id="panel-title" ref={heading} tabIndex={-1}>
          {info.title}
        </h1>
        {children}

        {/* el juego sigue: desde aquí se puede saltar a jugar este green */}
        {section && (
          <div className="panel-game">
            {sunk === idx ? (
              <>
                <p>¡Embocaste el hoyo {idx + 1}!</p>
                <button type="button" className="btn btn-ink" onClick={() => playHole(next)}>
                  {next === 0 ? "Volver al hoyo 1" : `Seguir al hoyo ${next + 1}`}
                </button>
              </>
            ) : idx !== hole ? (
              <button type="button" className="btn btn-line" onClick={() => playHole(idx)}>
                Jugar el hoyo {idx + 1}
              </button>
            ) : (
              <Link href="/" className="btn btn-line">
                Volver a mi bola
              </Link>
            )}
          </div>
        )}

        <footer className="panel-foot">
          <img src={LOGO} alt="Pit Stop Mini Golf" width={126} height={28} loading="lazy" />
          {page?.id !== "aviso-de-privacidad" && (
            <p className="panel-legal">
              <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>
            </p>
          )}
        </footer>
      </div>
    </main>
  );
}
