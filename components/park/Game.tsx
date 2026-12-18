"use client";

// Estado del juego de /juega. Es el único lugar que carga el parque 3D (three.js y R3F).

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { HOLES } from "@/lib/holes";
import { LOGO, PARQUE, SECTIONS } from "@/content/sections";
import type { Mode, SimState } from "./sim";

// El parque es 100 % WebGL: se carga solo en el navegador, y después de la primera pintura.
const Park = dynamic(() => import("./Park"), { ssr: false });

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

export default function Game() {
  const router = useRouter();
  const sim = useRef<SimState>(freshSim());
  const [mode, setModeState] = useState<Mode>("intro");
  const [hole, setHole] = useState(0);
  const [shots, setShots] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [parkOn, setParkOn] = useState(false); // ya se pidió el código del 3D
  const [parkReady, setParkReady] = useState(false); // ya se dibujó el primer cuadro
  const toastTimer = useRef(0);
  const nextTimer = useRef(0);

  // el 3D (three.js) se pide cuando la página ya cargó y el navegador está libre:
  // la barra y la pantalla de carga pintan primero y la descarga no compite con ellas
  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const start = () => {
      // Safari no tiene requestIdleCallback
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(() => setParkOn(true), { timeout: 1500 });
      else timer = window.setTimeout(() => setParkOn(true), 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, []);

  // al salir de la página: sin temporizadores pendientes ni el cursor de mano que pone un letrero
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
  const onReady = useCallback(() => setParkReady(true), []);
  // letreros, globo, banderas y taller llevan a la página real de la sección
  const onSection = useCallback((i: number) => router.push(SECTIONS[i].href), [router]);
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
      {parkOn && (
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
      )}
      {/* pantalla de carga ligera (solo HTML y CSS) mientras llega el 3D */}
      <div className={`park-loader${parkReady ? " is-done" : ""}`} aria-hidden="true">
        <img className="park-loader-logo" src={LOGO} alt="" width={240} height={54} />
        <span className="park-loader-bar" />
        <span className="park-loader-text">{PARQUE.loading}</span>
      </div>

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
