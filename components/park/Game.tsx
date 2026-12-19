"use client";

// Estado del juego. Carga el parque 3D (three.js y R3F): solo se importa de forma dinámica, al abrir el popup
// (components/site/GameLauncher.tsx).

import { useCallback, useEffect, useRef, useState } from "react";
import { HOLES } from "@/lib/holes";
import { PARQUE } from "@/content/sections";
import Park from "./Park";
import type { Mode, SimState } from "./sim";

const NEXT_HOLE_DELAY = 1400; // ms que se celebra el hoyo antes de pasar al siguiente

const aimAt = (i: number, from = HOLES[i].tee) => Math.atan2(HOLES[i].cup.y - from.y, HOLES[i].cup.x - from.x);

const freshSim = (): SimState => ({
  t: 0,
  hole: 0,
  ball: { p: { ...HOLES[0].tee }, v: { x: 0, y: 0 } },
  rest: { ...HOLES[0].tee },
  moving: false,
  sinking: 0,
  splashing: 0,
  bumperHit: [],
  aimAngle: aimAt(0),
  aimPower: 0.45,
  aiming: false,
  mode: "intro",
  introT: 0,
  settling: true,
});

export default function Game({
  onSection,
  onReady,
}: {
  onSection: (i: number) => void; // letreros, globo, banderas y taller: estable (Player registra eventos con ella)
  onReady: () => void; // ya se dibujó el primer cuadro
}) {
  const sim = useRef<SimState>(freshSim());
  const [mode, setModeState] = useState<Mode>("intro");
  const [hole, setHole] = useState(0);
  const [shots, setShots] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef(0);
  const nextTimer = useRef(0);

  // al cerrar: sin temporizadores pendientes ni el cursor de mano que pone un letrero
  useEffect(
    () => () => {
      clearTimeout(toastTimer.current);
      clearTimeout(nextTimer.current);
      document.body.style.cursor = "";
    },
    [],
  );

  const placeAtTee = useCallback((i: number) => {
    const s = sim.current;
    const h = HOLES[i];
    s.hole = i;
    s.ball = { p: { ...h.tee }, v: { x: 0, y: 0 } };
    s.rest = { ...h.tee };
    s.moving = false;
    s.sinking = 0;
    s.splashing = 0;
    s.bumperHit = [];
    s.aiming = false;
    s.aimAngle = aimAt(i);
    setHole(i);
  }, []);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // callbacks estables: Player registra sus eventos de entrada con ellos
  const onIntroDone = useCallback(() => {
    if (sim.current.mode !== "intro") return;
    sim.current.mode = "play";
    setModeState("play");
  }, []);
  // al embocar se festeja y se sigue al siguiente hoyo, sin sacar al jugador del juego
  const onSunk = useCallback(
    (i: number) => {
      flash(PARQUE.sunk);
      nextTimer.current = window.setTimeout(() => placeAtTee((i + 1) % HOLES.length), NEXT_HOLE_DELAY);
    },
    [flash, placeAtTee],
  );
  const onWater = useCallback(() => flash(PARQUE.water), [flash]);
  const onShot = useCallback(() => setShots((n) => n + 1), []);

  return (
    <div className="game">
      <Park
        sim={sim}
        onSection={onSection}
        onIntroDone={onIntroDone}
        onSunk={onSunk}
        onWater={onWater}
        onShot={onShot}
        onReady={onReady}
        activeHole={hole}
      />

      {mode === "play" && shots === 0 && (
        <p className="hint">
          {PARQUE.hint}
          <span>{PARQUE.hint2}</span>
        </p>
      )}
      {toast && (
        <p className="toast" role="status">
          {toast}
        </p>
      )}
    </div>
  );
}
