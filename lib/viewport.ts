// Puente entre la interfaz (HTML) y el parque 3D.

/** Celular o tableta: dedo en vez de mouse. */
export const isCoarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/** Despierta el render del parque (frameloop "demand") por un momento: algo de la interfaz cambió. */
export const wakePark = () => window.dispatchEvent(new Event("pitstop:wake"));

export type ScreenRect = { left: number; top: number; width: number; height: number };

export const parkView = {
  /** Rectángulo en pantalla (px de la ventana) del letrero de un hoyo, o null si no se ve. Lo llena Player. */
  boardRect: (() => null) as (hole: number) => ScreenRect | null,
  /** La cámara ya llegó al letrero que se está leyendo. Lo llena Player. */
  arrived: () => false,
};

/** ¿La ruta actual llegó por navegación dentro del sitio (true) o por URL directa (false)? */
export const navState = { inApp: false };
