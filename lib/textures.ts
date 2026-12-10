// Texturas dibujadas en canvas: no hay imágenes que cargar.
import * as THREE from "three";
import { PARK } from "./brand-tokens";

const cache = new Map<string, THREE.Texture>();

// anisotropía: se ajusta al máximo del renderer en cuanto existe (ver configureTextures)
let maxAnisotropy = 8;

/** Se llama con el renderer: sube la anisotropía de todas las texturas al máximo que soporta. */
export function configureTextures(gl: THREE.WebGLRenderer) {
  const max = gl.capabilities.getMaxAnisotropy();
  if (max === maxAnisotropy) return;
  maxAnisotropy = max;
  cache.forEach((t) => {
    t.anisotropy = max;
    t.needsUpdate = true;
  });
}

function make(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat = true) {
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  // mipmaps + filtro trilineal: sin moiré en franjas finas vistas de lejos
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = maxAnisotropy;
  cache.set(key, t);
  return t;
}

/** Franjas de corte del pasto: una franja clara cada 1.6 m. */
export const turfTexture = () => {
  const t = make("turf", 128, 8, (c) => {
    c.fillStyle = PARK.turf;
    c.fillRect(0, 0, 128, 8);
    c.fillStyle = PARK.turfStripe;
    c.fillRect(0, 0, 64, 8);
  });
  t.repeat.set(1 / 1.6, 1 / 1.6);
  return t;
};

/** Piano de pista rojo y blanco; un ciclo = 0.64 m. La transición se suaviza unos píxeles contra el moiré. */
export const kerbTexture = () =>
  make("kerb", 128, 8, (c) => {
    const g = c.createLinearGradient(0, 0, 128, 0);
    const soft = 3 / 128; // ancho de la transición
    g.addColorStop(0, PARK.kerbRed);
    g.addColorStop(0.5 - soft, PARK.kerbRed);
    g.addColorStop(0.5 + soft, PARK.kerbCream);
    g.addColorStop(1 - soft, PARK.kerbCream);
    g.addColorStop(1, PARK.kerbRed);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 8);
  });

export const checkerTexture = () =>
  make(
    "checker",
    64,
    48,
    (c) => {
      for (let y = 0; y < 3; y++)
        for (let x = 0; x < 4; x++) {
          c.fillStyle = (x + y) % 2 ? PARK.checkerDark : PARK.checkerLight;
          c.fillRect(x * 16, y * 16, 16, 16);
        }
    },
    false,
  );

/** Flechas de turbo; se anima moviendo el offset. */
export const chevronTexture = () =>
  make("chevron", 128, 128, (c) => {
    c.fillStyle = PARK.chevronBase;
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = PARK.chevron;
    c.lineWidth = 18;
    c.lineJoin = "miter";
    c.beginPath();
    c.moveTo(34, 16);
    c.lineTo(84, 64);
    c.lineTo(34, 112);
    c.stroke();
  });

export const sandTexture = () =>
  make("sand", 128, 128, (c) => {
    c.fillStyle = PARK.sand;
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = Math.random() > 0.5 ? PARK.sandGrain : PARK.speckLight;
      c.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
  });

export const asphaltTexture = () => {
  const t = make("asphalt", 256, 256, (c) => {
    // concreto claro con losas
    c.fillStyle = PARK.concrete;
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) {
      const v = Math.random();
      c.fillStyle = v > 0.5 ? PARK.speckLight : PARK.speckDark;
      c.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
    }
    c.strokeStyle = PARK.seam;
    c.lineWidth = 2;
    c.strokeRect(1, 1, 254, 254);
  });
  t.repeat.set(84 / 4, 58 / 4);
  return t;
};

export const waterTexture = () =>
  make("water", 128, 128, (c) => {
    c.fillStyle = PARK.water;
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = PARK.wave;
    c.lineWidth = 3;
    for (let y = 16; y < 128; y += 32) {
      c.beginPath();
      for (let x = 0; x <= 128; x += 4) {
        const yy = y + Math.sin((x / 128) * Math.PI * 2) * 5;
        x ? c.lineTo(x, yy) : c.moveTo(x, yy);
      }
      c.stroke();
    }
  });

/** Letrero con texto (número de hoyo + nombre, o el letrero del taller). */
export function signTexture(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const old = cache.get(key);
  if (old) {
    old.dispose();
    cache.delete(key);
  }
  return make(key, w, h, (c) => draw(c, w, h), false);
}
