// Diseño de cada green, en unidades de física (cada green cabe en 1000 x 640).
// lib/world.ts los convierte a metros y los acomoda en el parque 3D.

export type Vec = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type Hole = {
  par: number;
  tee: Vec;
  cup: Vec;
  fairway: Vec[]; // polígono del green; sus bordes son bardas
  walls?: [Vec, Vec][]; // bardas sueltas
  blocks?: Vec[][]; // obstáculos sólidos (polígonos)
  bumpers?: { c: Vec; r: number }[]; // pilas de llantas
  boosts?: { rect: Rect; dir: Vec }[]; // franjas de turbo
  sand?: Rect[];
  water?: Rect[];
  spinner?: { c: Vec; len: number; speed: number }; // barra giratoria
};

const v = (x: number, y: number): Vec => ({ x, y });

export const HOLES: Hole[] = [
  // 1 · Salida
  {
    par: 3,
    tee: v(170, 380),
    cup: v(830, 260),
    fairway: [v(80, 150), v(920, 150), v(920, 490), v(80, 490)],
    // chicana: una barrera baja desde arriba y otra sube desde abajo
    blocks: [
      [v(380, 150), v(420, 150), v(420, 330), v(380, 330)],
      [v(600, 310), v(640, 310), v(640, 490), v(600, 490)],
    ],
  },
  // 2 · La pista (curva en L con turbos)
  {
    par: 3,
    tee: v(160, 470),
    cup: v(810, 165),
    fairway: [v(80, 380), v(720, 380), v(720, 80), v(900, 80), v(900, 500), v(840, 560), v(80, 560)],
    boosts: [
      { rect: { x: 430, y: 420, w: 170, h: 100 }, dir: v(1, 0) },
      { rect: { x: 745, y: 250, w: 130, h: 90 }, dir: v(0, -1) },
    ],
    bumpers: [{ c: v(300, 470), r: 26 }],
  },
  // 3 · Precios (barra giratoria en la compuerta)
  {
    par: 3,
    tee: v(160, 320),
    cup: v(840, 230),
    fairway: [v(80, 140), v(920, 140), v(920, 500), v(80, 500)],
    blocks: [
      [v(485, 140), v(515, 140), v(515, 255), v(485, 255)],
      [v(485, 385), v(515, 385), v(515, 500), v(485, 500)],
    ],
    spinner: { c: v(500, 320), len: 62, speed: 1.7 },
    sand: [{ x: 690, y: 330, w: 140, h: 110 }],
  },
  // 4 · Eventos (pinball de llantas)
  {
    par: 3,
    tee: v(150, 320),
    cup: v(850, 320),
    fairway: [v(80, 320), v(240, 100), v(760, 100), v(920, 320), v(760, 540), v(240, 540)],
    bumpers: [
      { c: v(380, 225), r: 32 },
      { c: v(380, 415), r: 32 },
      { c: v(520, 320), r: 36 },
      { c: v(660, 225), r: 32 },
      { c: v(660, 415), r: 32 },
    ],
  },
  // 5 · Visítanos (agua, arena y turbo final)
  {
    par: 4,
    tee: v(170, 170),
    cup: v(850, 175),
    fairway: [v(80, 80), v(920, 80), v(920, 560), v(80, 560)],
    water: [{ x: 340, y: 80, w: 200, h: 300 }],
    sand: [{ x: 620, y: 330, w: 150, h: 120 }],
    walls: [[v(730, 80), v(730, 290)]],
    boosts: [{ rect: { x: 560, y: 470, w: 160, h: 80 }, dir: v(1, 0) }],
  },
];
