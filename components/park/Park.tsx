"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { HOLES } from "@/lib/holes";
import { BRAND, SECTIONS } from "@/content/sections";
import { setMuted, sfx } from "@/lib/sound";
import Green from "./Green";
import Board, { SignContent, type BoardAction } from "./Board";
import Player from "./Player";
import { Decor, Environment, Garage } from "./Scene";
import type { Mode, SimState } from "./sim";

const freshSim = (): SimState => ({
  t: 0,
  hole: 0,
  ball: { p: { ...HOLES[0].tee }, v: { x: 0, y: 0 } },
  rest: { ...HOLES[0].tee },
  moving: false,
  sinking: 0,
  splashing: 0,
  bumperHit: [],
  aimAngle: Math.atan2(HOLES[0].cup.y - HOLES[0].tee.y, HOLES[0].cup.x - HOLES[0].tee.x),
  aimPower: 0.45,
  aiming: false,
  mode: "intro",
  read: 0,
  introT: 0,
});

export default function Park() {
  const sim = useRef<SimState>(freshSim());
  const [mode, setModeState] = useState<Mode>("intro");
  const [hole, setHole] = useState(0);
  const [read, setRead] = useState(0);
  const [sunk, setSunk] = useState<number | null>(null); // letrero abierto por embocar
  const [muted, setMutedState] = useState(false);
  const [menu, setMenu] = useState(false);
  const [shots, setShots] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [compact, setCompact] = useState(false);

  // en pantallas angostas el letrero se lee en una hoja abajo, no dentro del 3D
  useEffect(() => {
    const check = () => setCompact(window.innerWidth < 760 || window.innerHeight > window.innerWidth * 1.1);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    document.fonts
      .load('900 100px "Anybody Variable"')
      .then(() => document.fonts.ready)
      .then(() => setFontsReady(true))
      .catch(() => setFontsReady(true));
  }, []);

  const setMode = useCallback((m: Mode) => {
    sim.current.mode = m;
    setModeState(m);
  }, []);

  const placeAtTee = useCallback(
    (i: number) => {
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
      s.aimAngle = Math.atan2(h.cup.y - h.tee.y, h.cup.x - h.tee.x);
      setHole(i);
    },
    [],
  );

  const openBoard = useCallback(
    (i: number, fromSink = false) => {
      sim.current.read = i;
      setRead(i);
      setSunk(fromSink ? i : null);
      setMenu(false);
      setMode("read");
    },
    [setMode],
  );

  const backToBall = useCallback(() => {
    const s = sim.current;
    if (s.sinking) placeAtTee(s.hole);
    setSunk(null);
    setMode("play");
  }, [placeAtTee, setMode]);

  const playHole = useCallback(
    (i: number) => {
      placeAtTee(i);
      setSunk(null);
      setMenu(false);
      setMode("play");
    },
    [placeAtTee, setMode],
  );

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2200);
  }, []);

  // acciones de cada letrero según cómo se llegó a él
  const actionsFor = (i: number): [BoardAction, BoardAction] => {
    if (sunk === i) {
      const next = (i + 1) % HOLES.length;
      return [
        { label: next === 0 ? "Volver al hoyo 1" : `Ir al hoyo ${next + 1}`, onClick: () => playHole(next) },
        { label: "Repetir este hoyo", onClick: () => playHole(i) },
      ];
    }
    if (i === hole) return [{ label: "Volver a mi bola", onClick: backToBall }, { label: "Empezar este hoyo de nuevo", onClick: () => playHole(i) }];
    return [{ label: `Jugar el hoyo ${i + 1}`, onClick: () => playHole(i) }, { label: "Volver a mi bola", onClick: backToBall }];
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (menu) setMenu(false);
        else if (sim.current.mode === "read") backToBall();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, backToBall]);

  return (
    <main className="park">
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 2]}
        camera={{ fov: 48, near: 0.1, far: 1500, position: [-6, 30, 40] }}
        gl={{ antialias: true }}
        aria-hidden="true"
      >
        <Environment />
        {HOLES.map((_, i) => (
          <Green key={i} idx={i} sim={sim} onFlag={(n) => openBoard(n)} />
        ))}
        {SECTIONS.map((s, i) => {
          const [primary, secondary] = actionsFor(i);
          return (
            <Board
              key={s.id}
              idx={i}
              section={s}
              open={mode === "read" && read === i}
              compact={compact}
              fontsReady={fontsReady}
              primary={primary}
              secondary={secondary}
              onOpen={() => openBoard(i)}
            />
          );
        })}
        <Garage fontsReady={fontsReady} onClick={() => openBoard(HOLES.length - 1)} />
        <Decor />
        <Player
          sim={sim}
          onIntroDone={() => sim.current.mode === "intro" && setMode("play")}
          onSunk={(i) => openBoard(i, true)}
          onWater={() => flash("Al agua. La bola regresa a donde estaba.")}
          onShot={() => setShots((n) => n + 1)}
        />
      </Canvas>

      {/* capa mínima sobre el parque */}
      <header className="chrome">
        <span className="mark">{BRAND.name}</span>
        <div className="chrome-right">
          <button
            className="chip"
            onClick={() => {
              sfx.unlock();
              setMuted(!muted);
              setMutedState(!muted);
            }}
            aria-pressed={muted}
            aria-label={muted ? "Activar sonido" : "Silenciar"}
          >
            {muted ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 9l5 6M21 9l-5 6" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /></svg>
            )}
          </button>
          <button className="chip chip-text" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="mapa">
            Mapa
          </button>
        </div>
      </header>

      <nav id="mapa" className={`map ${menu ? "is-open" : ""}`} aria-label="Mapa del parque" inert={!menu}>
        <ol>
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <button onClick={() => openBoard(i)}>
                <span className="map-num">{i + 1}</span>
                {s.name}
              </button>
            </li>
          ))}
        </ol>
        <a className="btn btn-pit" href={BRAND.whatsapp} target="_blank" rel="noreferrer">
          Reservar por WhatsApp
        </a>
      </nav>

      {mode === "read" && compact && (
        <div className="sheet" key={read}>
          {(() => {
            const [primary, secondary] = actionsFor(read);
            return <SignContent section={SECTIONS[read]} primary={primary} secondary={secondary} className="sign sign-sheet" />;
          })()}
        </div>
      )}

      {mode === "play" && shots === 0 && (
        <p className="hint">
          Arrastra hacia atrás y suelta para tirar.
          <span>Toca una bandera o un letrero para ir a esa parte del parque.</span>
        </p>
      )}
      {toast && (
        <p className="toast" role="status">
          {toast}
        </p>
      )}

      {/* el contenido completo, también para lectores de pantalla y buscadores */}
      <section className="sr-only">
        <h1>
          {BRAND.name} {BRAND.tagline}
        </h1>
        {SECTIONS.map((s) => (
          <article key={s.id}>
            <h2>{s.title}</h2>
            {s.body.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            {s.facts && (
              <dl>
                {s.facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </article>
        ))}
        <a href={BRAND.whatsapp}>Reservar por WhatsApp</a>
      </section>
    </main>
  );
}
