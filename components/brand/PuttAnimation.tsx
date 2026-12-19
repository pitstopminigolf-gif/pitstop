"use client";

// Animación del ícono del banner #juega (IconGreenPutter): el putter pega, la bola rueda hasta el hoyo y la
// bandera ondea. Corre una vez al entrar en pantalla y se repite al pasar el mouse por el banner.
// Solo transform, con Web Animations. Las coordenadas son las del viewBox (1011.69 × 781.55).

import { useEffect, useRef } from "react";

type Point = [number, number];

const HIT = 400; // ms: el putter va hacia atrás y toca la bola
const ROLL = 1100;
const DROP = 160; // la bola cae en el hoyo
const WAVE = 600; // por ciclo, dos ciclos

const GRIP = "990px 370px"; // el putter gira desde la punta del grip
const BALL: Point = [735, 676];
// de la bola a la base del asta, por el centro del green
const PATH: Point[] = [BALL, [600, 590], [470, 470], [330, 360], [160, 355]];
const POLE = "158px 80px"; // las telas ondean desde el asta

/** Puntos sobre una curva suave (Catmull-Rom) que pasa por los puntos guía, a distancias iguales. */
function samplePath(points: Point[], count: number): Point[] {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))];
  const fine: Point[] = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const f = (n: 0 | 1) =>
        0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3);
      fine.push([f(0), f(1)]);
    }
  fine.push(at(points.length - 1));
  const dist = [0];
  for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  return Array.from({ length: count + 1 }, (_, n) => fine[Math.max(0, dist.findIndex((d) => d >= (dist[dist.length - 1] * n) / count - 1e-6))]);
}

function play(root: HTMLElement): Animation[] {
  const part = (name: string) => Array.from(root.querySelectorAll<SVGElement>(`[data-part="${name}"]`));
  const move = ([x, y]: Point, scale = 1) => `translate(${(x - BALL[0]).toFixed(1)}px, ${(y - BALL[1]).toFixed(1)}px) scale(${scale})`;
  const end = PATH[PATH.length - 1];
  const swing = HIT + 260; // con el seguimiento después del golpe
  return [
    ...part("putter").map((el) =>
      el.animate(
        [
          { transform: "rotate(0deg)", easing: "ease-out" },
          { transform: "rotate(-12deg)", offset: 240 / swing, easing: "ease-in" },
          { transform: "rotate(0deg)", offset: HIT / swing, easing: "ease-out" },
          { transform: "rotate(5deg)", offset: (HIT + 90) / swing, easing: "ease-in-out" },
          { transform: "rotate(0deg)" },
        ],
        { duration: swing },
      ),
    ),
    ...part("bola").flatMap((el) => [
      el.animate(
        samplePath(PATH, 32).map((p) => ({ transform: move(p) })),
        { delay: HIT, duration: ROLL, easing: "cubic-bezier(0.3, 0.5, 0.5, 1)", fill: "forwards" },
      ),
      el.animate([{ transform: move(end) }, { transform: move(end, 0) }], { delay: HIT + ROLL, duration: DROP, easing: "ease-in", fill: "forwards" }),
    ]),
    ...part("bandera").map((el) =>
      el.animate([{ transform: "skewY(0deg)" }, { transform: "skewY(-7deg)" }, { transform: "skewY(6deg)" }, { transform: "skewY(0deg)" }], {
        delay: HIT + ROLL + DROP,
        duration: WAVE,
        iterations: 2,
        easing: "ease-in-out",
      }),
    ),
  ];
}

export default function PuttAnimation({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const banner = el.closest("section") ?? el;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let running: Animation[] = [];
    let seen = false;
    const run = () => {
      if (reduced.matches || running.some((a) => a.playState === "running")) return;
      running.forEach((a) => a.cancel()); // la bola regresa a su lugar
      running = play(el);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen = true;
        io.disconnect();
        run();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    const onEnter = (e: PointerEvent) => seen && e.pointerType === "mouse" && run();
    banner.addEventListener("pointerenter", onEnter as EventListener);
    return () => {
      io.disconnect();
      banner.removeEventListener("pointerenter", onEnter as EventListener);
      running.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <div ref={box} className="putt" style={{ "--grip": GRIP, "--ball": `${BALL[0]}px ${BALL[1]}px`, "--pole": POLE } as React.CSSProperties}>
      {children}
    </div>
  );
}
