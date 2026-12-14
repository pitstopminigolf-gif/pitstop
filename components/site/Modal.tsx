"use client";

// Modal de sección: vive en el layout de (secciones), así que no se vuelve a montar al pasar de una
// sección a otra. El contenido lo renderiza el servidor (cada page.tsx); aquí solo va el marco.
//
// Al abrir desde el parque, la cámara vuela al letrero y, cuando llega (o a los 600 ms), el modal
// crece desde el letrero proyectado en pantalla (FLIP). Al cerrar regresa hacia el letrero.
// Por URL directa aparece ya abierto, con un fade corto.

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HOLES } from "@/lib/holes";
import { LOGO, PARQUE, SECTIONS, pageOf, sectionIndexOf } from "@/content/sections";
import { navState, parkView, type ScreenRect } from "@/lib/viewport";
import { usePark } from "./SiteShell";
import { CloseIcon } from "./NavBar";

const WAIT_MAX = 600; // ms máximos esperando a la cámara antes de abrir

type Phase = "wait" | "open" | "closing";

const ModalCtx = createContext<{ close: (after?: () => void) => void }>({ close: () => {} });
/** Para que el contenido (p. ej. la confirmación del formulario) pueda cerrar el modal. */
export const useModal = () => useContext(ModalCtx);

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([type="hidden"]):not([tabindex="-1"]), select, textarea, [tabindex]:not([tabindex="-1"])';

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function motion() {
  const css = getComputedStyle(document.documentElement);
  const dur = css.getPropertyValue("--dur-modal").trim();
  return {
    duration: dur.endsWith("ms") ? parseFloat(dur) : parseFloat(dur) * 1000,
    easing: css.getPropertyValue("--ease-out").trim() || "ease-out",
  };
}
/** Transformación que lleva el modal (en su lugar final) al rectángulo del letrero. */
function toRect(el: HTMLElement, r: ScreenRect) {
  const to = el.getBoundingClientRect();
  return `translate(${r.left - to.left}px, ${r.top - to.top}px) scale(${r.width / to.width}, ${r.height / to.height})`;
}

export default function Modal({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const idx = sectionIndexOf(pathname);
  const section = SECTIONS[idx];
  const page = section ? undefined : pageOf(pathname); // reservar, aviso: sin letrero
  const info = section ?? page;
  const { hole, sunk, placeAtTee } = usePark();

  // por URL directa (hidratación) se abre ya; dentro del sitio se espera a la cámara
  const [phase, setPhase] = useState<Phase>(() => (navState.inApp ? "wait" : "open"));
  const [deepLink] = useState(() => !navState.inApp);
  const [scrolled, setScrolled] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // mientras hay un modal: sin globos ni botón de WhatsApp (CSS), y se recuerda quién lo abrió
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.modal = "open";
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      delete root.dataset.modal;
    };
  }, []);

  // espera a que la cámara llegue al letrero (o 600 ms)
  useEffect(() => {
    if (phase !== "wait") return;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      if (!section || parkView.arrived() || performance.now() - t0 >= WAIT_MAX) setPhase("open");
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, section]);

  // animación de entrada
  const animatedIn = useRef(false);
  useLayoutEffect(() => {
    if (phase !== "open" || animatedIn.current) return;
    animatedIn.current = true;
    const el = box.current;
    const ov = overlay.current;
    if (!el || !ov) return;
    title.current?.focus({ preventScroll: true });
    if (deepLink) return; // el CSS ya hace el fade corto
    const { duration, easing } = motion();
    const rect = section ? parkView.boardRect(idx) : null;
    ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: "linear" });
    if (reducedMotion()) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: "linear" });
      return;
    }
    if (rect) {
      el.animate([{ transform: toRect(el, rect), opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration, easing });
      // el contenido aparece en la segunda mitad, para que no se vea estirado
      for (const child of Array.from(el.children))
        child.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration, easing: "linear" });
    } else {
      el.animate([{ transform: "scale(0.96)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration, easing });
    }
  }, [phase, deepLink, section, idx]);

  const close = useCallback(
    (after?: () => void) => {
      if (phaseRef.current === "closing") return;
      setPhase("closing");
      const back = opener.current;
      const done = () => {
        after?.();
        router.push("/");
        // si lo abrió un globo o un letrero del parque (oculto para lectores de pantalla), el foco no vuelve ahí
        if (back?.isConnected && back.getClientRects().length && !back.closest(".park")) back.focus({ preventScroll: true });
        else (document.activeElement as HTMLElement | null)?.blur?.();
      };
      const el = box.current;
      const ov = overlay.current;
      if (!el || !ov) return done();
      const { duration, easing } = motion();
      const rect = section && !reducedMotion() ? parkView.boardRect(idx) : null;
      const opts = { duration, easing, fill: "forwards" as const };
      ov.animate([{ opacity: 1 }, { opacity: 0 }], { ...opts, easing: "linear" });
      let anim: Animation;
      if (rect) {
        for (const child of Array.from(el.children))
          child.animate([{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], { ...opts, easing: "linear" });
        anim = el.animate([{ transform: "none", opacity: 1 }, { transform: toRect(el, rect), opacity: 0.6, offset: 0.85 }, { transform: toRect(el, rect), opacity: 0 }], opts);
      } else if (reducedMotion()) {
        anim = el.animate([{ opacity: 1 }, { opacity: 0 }], { ...opts, easing: "linear" });
      } else {
        anim = el.animate([{ transform: "none", opacity: 1 }, { transform: "scale(0.96)", opacity: 0 }], opts);
      }
      anim.finished.then(done, done);
    },
    [router, section, idx],
  );

  // al pasar a otra sección con el modal abierto: scroll arriba y foco en el título
  const firstPath = useRef(true);
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    body.current?.scrollTo({ top: 0 });
    setScrolled(false);
    title.current?.focus({ preventScroll: true });
  }, [pathname]);

  // Esc cierra (si el menú del celular está abierto, primero se cierra el menú); Tab no sale del modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = box.current;
      if (!el || phaseRef.current !== "open") return;
      if (e.key === "Escape") {
        if (document.getElementById("menu-movil")?.hidden === false || e.defaultPrevented) return;
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.getClientRects().length);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = el.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first || document.activeElement === title.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  if (!info) return null;
  const next = (idx + 1) % HOLES.length;

  return (
    <ModalCtx.Provider value={{ close }}>
      <div className={`modal-root is-${phase}${deepLink ? " is-deeplink" : ""}`}>
        <div ref={overlay} className="modal-overlay" onClick={() => close()} aria-hidden="true" />
        <div ref={box} className="modal" id="contenido" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <header className={`modal-head${scrolled ? " is-scrolled" : ""}`}>
            <div className="modal-titles">
              <p className="modal-eyebrow">{info.eyebrow}</p>
              <h1 id="modal-title" ref={title} tabIndex={-1}>
                {info.title}
              </h1>
              <p className="modal-intro">{info.intro}</p>
            </div>
            <button type="button" className="icon-btn" onClick={() => close()} aria-label="Cerrar y volver al parque">
              <CloseIcon />
            </button>
          </header>
          <div ref={body} className="modal-body" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}>
            {children}

            {/* el juego sigue: desde aquí se puede saltar a jugar este green */}
            {section && (sunk === idx || idx !== hole) && (
              <div className="modal-game">
                {sunk === idx && <p>{PARQUE.sunk}</p>}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => close(() => placeAtTee(sunk === idx ? next : idx))}
                >
                  {sunk === idx ? (next === 0 ? "Volver al hoyo 1" : `Seguir al hoyo ${next + 1}`) : `Jugar el hoyo ${idx + 1}`}
                </button>
              </div>
            )}

            <footer className="modal-foot">
              <img src={LOGO} alt="Pit Stop Mini Golf" width={107} height={24} loading="lazy" />
              {page?.id !== "aviso-de-privacidad" && <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>}
            </footer>
          </div>
        </div>
      </div>
    </ModalCtx.Provider>
  );
}
