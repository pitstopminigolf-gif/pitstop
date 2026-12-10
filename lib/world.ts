// Cómo se acomodan los 5 greens dentro del parque 3D.
// La física sigue en las unidades de lib/holes.ts (1000 x 640 por green);
// aquí se convierten a metros: 1 unidad = 2 cm, así que cada green mide 20 x 12.8 m.
import type { Vec } from "./holes";

export const S = 0.02;
export const TURF_TOP = 0.12; // altura de la superficie del pasto
export const BALL_Y = TURF_TOP + 9 * S; // centro de la bola sobre el pasto

// esquina superior izquierda de cada green en el parque (x, z)
export const PLACE: { x: number; z: number }[] = [
  { x: -34, z: 4 },
  { x: -11, z: 4 },
  { x: 12, z: 4 },
  { x: 12, z: -20 },
  { x: -11, z: -20 },
];

// el taller de Pit Stop ocupa el sexto lugar de la cuadrícula
export const GARAGE = { x: -24, z: -14 };

export const toWorld = (hole: number, p: Vec) => ({
  x: PLACE[hole].x + p.x * S,
  z: PLACE[hole].z + p.y * S,
});

// letrero de cada green: detrás del borde lejano (-z), centrado, mirando a +z
export const BOARD = { w: 8, h: 5, y: 3.6 };
export const boardPos = (hole: number) => ({
  x: PLACE[hole].x + 10,
  z: PLACE[hole].z - 2.4,
});
