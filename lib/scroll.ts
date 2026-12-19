// Scroll de la página: con Lenis cuando está activo (components/site/SmoothScroll.tsx) y nativo si no
// (movimiento reducido). Lo usan los links, el juego, el menú y el formulario.
import type Lenis from "lenis";

let lenis: Lenis | null = null;
let locks = 0; // popup del juego y menú de celular: mientras haya alguno, la página no se mueve

export function setLenis(instance: Lenis | null) {
  lenis = instance;
  if (locks) lenis?.stop();
}

/** Detiene el scroll de la página. Devuelve la función que lo libera. */
export function lockScroll() {
  locks++;
  lenis?.stop();
  return () => {
    if (--locks === 0) lenis?.start();
  };
}

/**
 * Lleva a un elemento, o hasta arriba con null. El espacio del header (60 px, 54 en celular, + 8) está en el
 * scroll-margin-top de globals.css: lo respetan Lenis, el scroll nativo y la carga con #ancla.
 */
export function scrollToTarget(el: Element | null, block: "start" | "center" = "start") {
  if (!lenis) return el ? el.scrollIntoView({ block }) : window.scrollTo({ top: 0 });
  if (!el) return lenis.scrollTo(0);
  if (block === "start") return lenis.scrollTo(el as HTMLElement);
  const r = el.getBoundingClientRect();
  lenis.scrollTo(window.scrollY + r.top - (window.innerHeight - r.height) / 2);
}
