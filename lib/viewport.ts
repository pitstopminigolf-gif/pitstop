// Interfaz que tapa el parque. Las medidas viven en app/globals.css; la cámara las lee del DOM.

/** Hoja inferior (celular vertical). En horizontal bajito se usa un panel lateral angosto. Igual que en el CSS. */
export const SHEET_QUERY = "(max-width: 759.98px) and (min-height: 500.02px)";

/** Celular o tableta: dedo en vez de mouse. */
export const isCoarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/** Zona de la ventana que no tapan la barra ni el panel/hoja, en px. */
export function freeArea(W: number, H: number) {
  let top = 0, right = W, bottom = H;
  const nav = document.querySelector(".nav")?.getBoundingClientRect();
  if (nav) top = nav.bottom;
  const panel = document.querySelector(".panel")?.getBoundingClientRect();
  if (panel && panel.width > 0 && panel.top < H) {
    if (panel.left <= 2 && panel.right >= W - 2) bottom = Math.min(bottom, panel.top); // hoja inferior
    else right = Math.min(right, panel.left - 12); // panel lateral
  }
  return { top, right, bottom };
}

/** Despierta el render del parque (frameloop "demand") por un momento: algo de la interfaz cambió. */
export const wakePark = () => window.dispatchEvent(new Event("pitstop:wake"));
