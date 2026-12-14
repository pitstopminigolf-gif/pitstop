"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { HOLES } from "@/lib/holes";
import { SECTIONS } from "@/content/sections";
import { isCoarse } from "@/lib/viewport";
import { FONTS, LIGHT } from "@/lib/brand-tokens";
import Green from "./Green";
import Board from "./Board";
import Player from "./Player";
import { Decor, Environment, Garage } from "./Scene";
import type { SimState } from "./sim";
import { configureTextures } from "@/lib/textures";

/** Antes que el resto de la escena: deja listas las texturas con la anisotropía del renderer. */
function TextureSetup() {
  const gl = useThree((s) => s.gl);
  configureTextures(gl);
  return null;
}

/**
 * frameloop "demand": solo se dibuja cuando algo se mueve (bola, cámara, mira, intro)
 * o la interfaz avisa con "pitstop:wake". Con la pestaña oculta no se dibuja nada.
 * Las animaciones de adorno (bandera, barra giratoria) se quedan quietas mientras tanto.
 */
function FrameDriver({ sim }: { sim: React.RefObject<SimState> }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let raf = 0;
    let awakeUntil = performance.now() + 1000;
    let sig = "";
    const wake = () => {
      awakeUntil = performance.now() + 700;
      invalidate();
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const s = sim.current;
      if (!s) return;
      const now = performance.now();
      const nextSig = `${s.mode}|${s.read}|${s.hole}`;
      if (nextSig !== sig) {
        sig = nextSig;
        awakeUntil = now + 700;
      }
      if (now < awakeUntil || s.settling || s.moving || s.sinking || s.splashing || s.aiming) invalidate();
    };
    // arrastrando (botón o dedo abajo): la mira cambia aunque no se haya pasado el radio de cancelar
    const drag = (e: PointerEvent) => e.buttons && wake();
    raf = requestAnimationFrame(tick);
    const opts = { passive: true } as const;
    window.addEventListener("pitstop:wake", wake);
    window.addEventListener("resize", wake, opts);
    window.addEventListener("pointerdown", wake, opts);
    window.addEventListener("pointermove", drag, opts);
    window.addEventListener("keydown", wake, opts);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pitstop:wake", wake);
      window.removeEventListener("resize", wake);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("keydown", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [sim, invalidate]);
  return null;
}

/** Avisa cuando ya se dibujó el primer cuadro: entonces se quita la pantalla de carga. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(onReady);
  });
  return null;
}

type Quality = { dpr: number; shadowSize: number; shadows: boolean };

/** Escalones de calidad, de mejor a peor. PerformanceMonitor baja o sube de escalón según los FPS. */
function qualityLevels(coarse: boolean): Quality[] {
  const ratio = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const maxDpr = Math.min(ratio, coarse ? 1.5 : 2);
  const shadow = coarse ? 1024 : 2048;
  const levels: Quality[] = [{ dpr: maxDpr, shadowSize: shadow, shadows: true }];
  if (maxDpr > 1.25) levels.push({ dpr: 1.25, shadowSize: shadow, shadows: true });
  if (maxDpr > 1) levels.push({ dpr: 1, shadowSize: shadow, shadows: true });
  levels.push({ dpr: 1, shadowSize: shadow / 2, shadows: true });
  levels.push({ dpr: 1, shadowSize: shadow / 2, shadows: false });
  return levels;
}

export default function Park({
  sim,
  onSection,
  onIntroDone,
  onSunk,
  onWater,
  onShot,
  onReady,
  activeHole,
}: {
  sim: React.RefObject<SimState>;
  onSection: (i: number) => void;
  onIntroDone: () => void;
  onSunk: (hole: number) => void;
  onWater: () => void;
  onShot: () => void;
  onReady: () => void;
  activeHole: number; // hoyo donde está la bola: su letrero lleva el globo
}) {
  const [fontsReady, setFontsReady] = useState(false);
  const bubbleLayer = useRef<HTMLDivElement>(null);
  const [coarse] = useState(isCoarse);
  const levels = useMemo(() => qualityLevels(coarse), [coarse]);
  const [level, setLevel] = useState(0);
  const q = levels[Math.min(level, levels.length - 1)];

  useEffect(() => {
    Promise.all([document.fonts.load(`400 100px ${FONTS.display}`), document.fonts.load(`700 70px ${FONTS.text}`)])
      .then(() => document.fonts.ready)
      .then(() => setFontsReady(true))
      .catch(() => setFontsReady(true));
  }, []);

  const decline = useCallback(() => setLevel((l) => Math.min(levels.length - 1, l + 1)), [levels]);
  const incline = useCallback(() => setLevel((l) => Math.max(0, l - 1)), []);
  // si la calidad sube y baja sin parar, se queda en la más baja: sin sombras
  const fallback = useCallback(() => setLevel(levels.length - 1), [levels]);

  return (
    <div className="park" aria-hidden="true">
      {/* capa del globo del letrero: fija desde el principio, así drei no la cambia al conectar el canvas */}
      <div ref={bubbleLayer} className="bubble-layer" />
      <Canvas
        frameloop="demand"
        shadows={{ type: coarse ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap }}
        dpr={q.dpr}
        camera={{ fov: 48, near: 0.1, far: 1500, position: [-6, 30, 40] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          // Neutral (Khronos PBR Neutral) respeta los colores de marca; ACES volvía guinda el rojo
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = LIGHT.exposure;
        }}
      >
        <PerformanceMonitor onDecline={decline} onIncline={incline} onFallback={fallback} flipflops={4} />
        <FrameDriver sim={sim} />
        <FirstFrame onReady={onReady} />
        <TextureSetup />
        <Environment shadowSize={q.shadowSize} shadows={q.shadows} />
        {HOLES.map((_, i) => (
          <Green key={i} idx={i} sim={sim} onFlag={onSection} coarse={coarse} />
        ))}
        {SECTIONS.map((s, i) => (
          <Board key={s.id} idx={i} section={s} fontsReady={fontsReady} onOpen={() => onSection(i)} coarse={coarse} active={i === activeHole} bubbleLayer={bubbleLayer} />
        ))}
        <Garage onClick={() => onSection(SECTIONS.length - 1)} />
        <Decor trees={coarse ? 22 : 46} />
        <Player sim={sim} onIntroDone={onIntroDone} onSunk={onSunk} onWater={onWater} onShot={onShot} />
      </Canvas>
    </div>
  );
}
