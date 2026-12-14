// Interfaz que tapa el parque. Las medidas viven en app/globals.css; la cámara las lee del DOM.

/** Hoja inferior (celular vertical). En horizontal bajito se usa un panel lateral angosto. Igual que en el CSS. */
export const SHEET_QUERY = "(max-width: 759.98px) and (min-height: 500.02px)";

/** Celular o tableta: dedo en vez de mouse. */
export const isCoarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/** Zona del parque (W × H, el canvas) que no tapan el panel ni la hoja, en px del canvas.
 *  El parque empieza debajo del header, así que el header ya no tapa nada. */
export function freeArea(W: number, H: number) {
  const box = document.querySelector(".park")?.getBoundingClientRect();
  const ox = box?.left ?? 0, oy = box?.top ?? 0;
  let top = 0, right = W, bottom = H;
  const nav = document.querySelector(".nav")?.getBoundingClientRect();
  if (nav) top = Math.max(0, nav.bottom - oy);
  const panel = document.querySelector(".panel")?.getBoundingClientRect();
  if (panel && panel.width > 0 && panel.top - oy < H) {
    if (panel.left - ox <= 2 && panel.right - ox >= W - 2) bottom = Math.min(bottom, panel.top - oy); // hoja inferior
    else right = Math.min(right, panel.left - ox - 12); // panel lateral
  }
  return { top, right, bottom };
}

/** Despierta el render del parque (frameloop "demand") por un momento: algo de la interfaz cambió. */
export const wakePark = () => window.dispatchEvent(new Event("pitstop:wake"));
