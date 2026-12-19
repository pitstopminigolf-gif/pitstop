"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { setLenis } from "@/lib/scroll";

/** Scroll suave con la rueda del mouse. En touch se queda el nativo; con movimiento reducido no se inicia. */
export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    const sync = () => {
      lenis?.destroy();
      lenis = reduced.matches
        ? null
        : new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, autoRaf: true, stopInertiaOnNavigate: true });
      setLenis(lenis);
    };
    sync();
    // carga con ancla (/#eventos): cae directo en la sección, sin recorrer la página. Al recargar o volver,
    // el navegador restaura la posición y no se toca
    const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const section = location.hash && document.getElementById(location.hash.slice(1));
    let moved = false;
    const onInput = () => (moved = true);
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    if (section && entry?.type === "navigate") {
      const land = () => moved || section.scrollIntoView({ behavior: "instant" });
      inputs.forEach((e) => window.addEventListener(e, onInput, { passive: true, once: true }));
      land();
      // las fuentes pueden mover unos píxeles lo de arriba: se acomoda otra vez si nadie ha tocado nada
      document.fonts.ready.then(() => requestAnimationFrame(land));
    }
    reduced.addEventListener("change", sync);
    return () => {
      moved = true;
      inputs.forEach((e) => window.removeEventListener(e, onInput));
      reduced.removeEventListener("change", sync);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);
  return null;
}
