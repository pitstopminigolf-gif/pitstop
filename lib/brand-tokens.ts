// Tokens de marca para el parque 3D (three.js no lee variables CSS).
// Los colores base y derivados son los mismos que styles/tokens.css: si cambia uno, cambia el otro.
// Este archivo y styles/tokens.css son los únicos lugares del proyecto con colores escritos a mano.

export const PALETTE = {
  green500: "#799354",
  red500: "#E32800",
  black: "#000000",
  cream: "#F4F2E1",
  green700: "#4F6235",
  green300: "#8FA868",
  red700: "#B82000",
  cream200: "#E9E6CF",
} as const;

/** Mismo color con transparencia, para el canvas ("#RRGGBB" → "rgba(r,g,b,a)"). */
export function alpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export const FONTS = {
  display: '"Passion One", "Arial Black", sans-serif',
  text: '"Open Sauce Sans", system-ui, sans-serif',
} as const;

const P = PALETTE;
const CONCRETE = "#CFCAB8";
const SUN = "#FFF6EA"; // casi blanco: con tone mapping Neutral, un sol cálido apaga el verde
const OLIVE = "#6A8349";

/** Colores del parque. */
export const PARK = {
  // greens
  turf: P.green500,
  turfStripe: P.green300,
  turfSide: P.green700,
  obstacle: OLIVE,
  // bardas, remates y barra giratoria
  kerbRed: P.red500,
  kerbCream: P.cream,
  post: P.cream,
  // banderas: roja y crema alternadas; la del último hoyo, a cuadros
  flagA: P.red500,
  flagB: P.cream,
  checkerDark: P.black,
  checkerLight: P.cream,
  flagPole: P.cream200,
  cup: P.black,
  cupRim: P.cream200,
  tee: P.cream,
  // letreros
  boardBg: P.green500,
  boardTitle: P.cream, // número y nombre, Passion One
  boardFrame: P.black,
  // turbos
  chevron: P.cream,
  chevronBase: "rgba(0,0,0,.35)",
  // llantas y bumpers
  tire: "#111111",
  tireAccent: P.red500,
  bumperCore: P.red500,
  // superficies
  sand: "#D9CBA0",
  sandGrain: "rgba(106,84,40,.18)",
  water: "#4E8A8C",
  concrete: CONCRETE,
  outerGrass: "#6E8A4A",
  speckLight: alpha(P.cream, 0.22),
  speckDark: "rgba(0,0,0,.06)",
  seam: "rgba(0,0,0,.10)",
  wave: alpha(P.cream, 0.35),
  plazaEdge: P.cream,
  pitLines: P.cream,
  // taller
  garageWall: P.cream200,
  garageRoof: P.black,
  garageSign: P.cream, // fondo del logo en el letrero del taller
  curtain: CONCRETE,
  curtainRib: P.black, // con opacidad 0.18
  // decoración
  trunk: "#5C4630",
  crown: P.green700,
  crown2: OLIVE,
  cone: P.red500,
  coneBase: P.red700,
  coneBand: P.cream,
  lampPole: P.black,
  bulb: P.cream,
  bulbGlow: SUN,
  // jugador
  ball: P.cream,
  aim: P.cream, // puntos de la trayectoria y anillo de la bola
  powerLow: P.cream, // la fuerza va de crema a rojo
  powerHigh: P.red500,
} as const;

/** Luz y cielo: sol cálido y cielo un poco más cálido que el azul por defecto. */
export const LIGHT = {
  exposure: 0.96, // tone mapping Neutral; calibrado para que el pasto al sol se vea green-500
  sun: SUN,
  // calibrado: al sol, el pasto sale green-500 y las bardas red-500 / crema (luz total ≈ 1.25)
  sunIntensity: 4.6,
  hemiSky: "#E3ECF5", // un poco frío para compensar el piso del tone mapping en el azul
  hemiGround: P.green700,
  hemiIntensity: 1.5,
  fog: "#E4E3D2",
  // parámetros del cielo de drei: más turbidez y menos rayleigh = horizonte más cálido
  sky: { turbidity: 8, rayleigh: 1.1, mieCoefficient: 0.008, mieDirectionalG: 0.86 },
  // emisión de los letreros (para que se lean a la sombra)
  signGlow: P.cream,
} as const;
