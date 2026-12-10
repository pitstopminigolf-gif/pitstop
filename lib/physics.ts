import type { Hole, Rect, Vec } from "./holes";

export const BALL_R = 9;
export const KERB_W = 14; // ancho visual de la barda
export const CUP_R = 14;
export const MAX_SHOT = 23;

export type Ball = { p: Vec; v: Vec };

export type StepEvents = {
  wall?: number; // intensidad del golpe
  bumper?: boolean;
  boost?: boolean;
  water?: boolean;
  sunk?: boolean;
};

type Seg = [Vec, Vec];

export function segmentsOf(hole: Hole): Seg[] {
  const segs: Seg[] = [];
  const poly = (pts: Vec[]) => pts.forEach((a, i) => segs.push([a, pts[(i + 1) % pts.length]]));
  poly(hole.fairway);
  hole.blocks?.forEach(poly);
  hole.walls?.forEach((w) => segs.push(w));
  return segs;
}

export function spinnerEnds(hole: Hole, t: number): Seg | null {
  const s = hole.spinner;
  if (!s) return null;
  const a = t * s.speed;
  const dx = Math.cos(a) * s.len;
  const dy = Math.sin(a) * s.len;
  return [
    { x: s.c.x - dx, y: s.c.y - dy },
    { x: s.c.x + dx, y: s.c.y + dy },
  ];
}

const inRect = (p: Vec, r: Rect) => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

function closest(p: Vec, a: Vec, b: Vec): Vec {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby) / (abx * abx + aby * aby || 1)));
  return { x: a.x + abx * t, y: a.y + aby * t };
}

function collideSeg(ball: Ball, a: Vec, b: Vec, half: number, e: number, segVel?: (q: Vec) => Vec): number {
  const q = closest(ball.p, a, b);
  const dx = ball.p.x - q.x;
  const dy = ball.p.y - q.y;
  const d = Math.hypot(dx, dy);
  const min = BALL_R + half;
  if (d >= min || d === 0) return 0;
  const n = { x: dx / d, y: dy / d };
  ball.p.x = q.x + n.x * min;
  ball.p.y = q.y + n.y * min;
  const sv = segVel ? segVel(q) : { x: 0, y: 0 };
  const rx = ball.v.x - sv.x;
  const ry = ball.v.y - sv.y;
  const vn = rx * n.x + ry * n.y;
  if (vn >= 0) return 0;
  ball.v.x -= (1 + e) * vn * n.x;
  ball.v.y -= (1 + e) * vn * n.y;
  return -vn;
}

export const speed = (b: Ball) => Math.hypot(b.v.x, b.v.y);

/** Avanza un frame (60 fps) con sub-pasos. */
export function step(ball: Ball, hole: Hole, segs: Seg[], t: number): StepEvents {
  const ev: StepEvents = {};
  const SUB = 6;
  const spin = hole.spinner;

  for (let i = 0; i < SUB; i++) {
    ball.p.x += ball.v.x / SUB;
    ball.p.y += ball.v.y / SUB;

    for (const [a, b] of segs) {
      const hit = collideSeg(ball, a, b, KERB_W / 2, 0.72);
      if (hit > (ev.wall ?? 0)) ev.wall = hit;
    }

    if (spin) {
      const ends = spinnerEnds(hole, t)!;
      const w = spin.speed / 60; // rad por frame
      const hit = collideSeg(ball, ends[0], ends[1], 8, 0.8, (q) => ({
        x: -w * (q.y - spin.c.y),
        y: w * (q.x - spin.c.x),
      }));
      if (hit > (ev.wall ?? 0)) ev.wall = hit;
    }

    for (const bm of hole.bumpers ?? []) {
      const dx = ball.p.x - bm.c.x;
      const dy = ball.p.y - bm.c.y;
      const d = Math.hypot(dx, dy);
      const min = BALL_R + bm.r;
      if (d < min && d > 0) {
        const n = { x: dx / d, y: dy / d };
        ball.p.x = bm.c.x + n.x * min;
        ball.p.y = bm.c.y + n.y * min;
        const vn = ball.v.x * n.x + ball.v.y * n.y;
        if (vn < 0) {
          ball.v.x -= 2.15 * vn * n.x;
          ball.v.y -= 2.15 * vn * n.y;
          // las llantas siempre devuelven un empujón mínimo
          const s = speed(ball);
          if (s < 5) {
            ball.v.x += n.x * (5 - s);
            ball.v.y += n.y * (5 - s);
          }
          ev.bumper = true;
        }
      }
    }
  }

  // superficies
  let friction = 0.984;
  for (const s of hole.sand ?? []) if (inRect(ball.p, s)) friction = 0.9;
  for (const b of hole.boosts ?? []) {
    if (inRect(ball.p, b.rect)) {
      ball.v.x += b.dir.x * 0.7;
      ball.v.y += b.dir.y * 0.7;
      ev.boost = true;
    }
  }
  for (const w of hole.water ?? []) if (inRect(ball.p, w)) ev.water = true;

  ball.v.x *= friction;
  ball.v.y *= friction;
  let s = speed(ball);
  if (s > MAX_SHOT + 4) {
    ball.v.x *= (MAX_SHOT + 4) / s;
    ball.v.y *= (MAX_SHOT + 4) / s;
    s = MAX_SHOT + 4;
  }
  // desaceleración de rodamiento
  if (s > 0) {
    const ns = Math.max(0, s - 0.035);
    ball.v.x *= ns / s;
    ball.v.y *= ns / s;
  }

  // el hoyo
  const dx = hole.cup.x - ball.p.x;
  const dy = hole.cup.y - ball.p.y;
  const d = Math.hypot(dx, dy);
  s = speed(ball);
  if (d < CUP_R) {
    if (s < 7.5) ev.sunk = true;
    else {
      // demasiado rápido: la bola "da labio" y se desvía
      ball.v.x += (dx / d) * 0.9;
      ball.v.y += (dy / d) * 0.9;
    }
  } else if (d < CUP_R + 12 && s < 4) {
    ball.v.x += (dx / d) * 0.12;
    ball.v.y += (dy / d) * 0.12;
  }

  return ev;
}
