"use client";

import { useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HOLES } from "@/lib/holes";
import { SECTIONS } from "@/content/sections";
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

export default function Park({
  sim,
  onSection,
  onIntroDone,
  onSunk,
  onWater,
  onShot,
}: {
  sim: React.RefObject<SimState>;
  onSection: (i: number) => void;
  onIntroDone: () => void;
  onSunk: (hole: number) => void;
  onWater: () => void;
  onShot: () => void;
}) {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    document.fonts
      .load('900 100px "Anybody Variable"')
      .then(() => document.fonts.ready)
      .then(() => setFontsReady(true))
      .catch(() => setFontsReady(true));
  }, []);

  return (
    <div className="park" aria-hidden="true">
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 2]}
        camera={{ fov: 48, near: 0.1, far: 1500, position: [-6, 30, 40] }}
        gl={{ antialias: true }}
      >
        <TextureSetup />
        <Environment />
        {HOLES.map((_, i) => (
          <Green key={i} idx={i} sim={sim} onFlag={onSection} />
        ))}
        {SECTIONS.map((s, i) => (
          <Board key={s.id} idx={i} section={s} fontsReady={fontsReady} onOpen={() => onSection(i)} />
        ))}
        <Garage fontsReady={fontsReady} onClick={() => onSection(SECTIONS.length - 1)} />
        <Decor />
        <Player sim={sim} onIntroDone={onIntroDone} onSunk={onSunk} onWater={onWater} onShot={onShot} />
      </Canvas>
    </div>
  );
}
