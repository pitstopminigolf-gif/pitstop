import type { Ball } from "@/lib/physics";
import type { Vec } from "@/lib/holes";

export type Mode = "intro" | "play";

/** Estado mutable que comparten la física, la cámara y los objetos animados. */
export type SimState = {
  t: number;
  hole: number;
  ball: Ball;
  rest: Vec;
  moving: boolean;
  sinking: number; // segundos desde que cayó en el hoyo (0 = no)
  splashing: number; // segundos desde que cayó al agua (0 = no)
  bumperHit: number[];
  aimAngle: number; // dirección del tiro en el plano del green
  aimPower: number; // 0..1
  aiming: boolean; // el jugador está arrastrando o usando teclado
  mode: Mode;
  introT: number;
  settling: boolean; // la cámara todavía se está acomodando
};
