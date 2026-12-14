"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import { Instanced, mat4 } from "./instancing";
import { GARAGE } from "@/lib/world";
import { LIGHT, PARK } from "@/lib/brand-tokens";
import { LOGO, LOGO_RATIO } from "@/content/sections";
import { asphaltTexture, kerbTexture, signTexture } from "@/lib/textures";

/** Generador pseudoaleatorio estable para que la decoración no cambie entre visitas. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function Environment({ shadowSize, shadows }: { shadowSize: number; shadows: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const invalidate = useThree((s) => s.invalidate);
  // calidad adaptativa: cambiar el tamaño del mapa de sombras obliga a rehacerlo
  useEffect(() => {
    const l = light.current;
    if (!l) return;
    l.castShadow = shadows;
    if (l.shadow.mapSize.x !== shadowSize) {
      l.shadow.mapSize.set(shadowSize, shadowSize);
      l.shadow.map?.dispose();
      l.shadow.map = null;
    }
    invalidate();
  }, [shadowSize, shadows, invalidate]);
  return (
    <>
      <Sky sunPosition={[60, 14, 30]} {...LIGHT.sky} />
      <fog attach="fog" args={[LIGHT.fog, 70, 260]} />
      <hemisphereLight args={[LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemiIntensity]} />
      <directionalLight
        ref={light}
        position={[40, 34, 22]}
        intensity={LIGHT.sunIntensity}
        color={LIGHT.sun}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-far={140}
        // un texel de sombra mide ~5 cm (100 m / 2048): normalBias de ese orden quita el acné
        // y un bias de profundidad chico evita que las sombras se despeguen
        shadow-bias={-0.0001}
        shadow-normalBias={0.05}
      />
      {/* pasto alrededor del parque */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[800, 800]} />
        <meshStandardMaterial color={PARK.outerGrass} roughness={1} />
      </mesh>
      {/* plaza de concreto, como un pit lane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0, -3]} receiveShadow>
        <planeGeometry args={[84, 58]} />
        <meshStandardMaterial map={asphaltTexture()} roughness={0.92} />
      </mesh>
      {/* borde de la plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, -0.01, -3]} receiveShadow>
        <planeGeometry args={[85.6, 59.6]} />
        <meshStandardMaterial color={PARK.plazaEdge} roughness={0.9} />
      </mesh>
    </>
  );
}

// letrero del taller: el logo oficial rasterizado sobre crema (2048 px de ancho), sin redibujarlo
const SIGN_W = 15.6, SIGN_H = 2.9; // medidas de la cara del letrero, en metros
const SIGN_PX = 2048;

export function Garage({ onClick }: { onClick: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const sign = useMemo(
    () =>
      signTexture("garage", SIGN_PX, Math.round((SIGN_PX * SIGN_H) / SIGN_W), (c, w, h) => {
        c.fillStyle = PARK.garageSign;
        c.fillRect(0, 0, w, h);
      }),
    [],
  );
  useEffect(() => {
    let alive = true;
    let url = "";
    const cv = sign.image as HTMLCanvasElement;
    // el logo ocupa el 78 % del alto, centrado, con su proporción original
    const lh = Math.round(cv.height * 0.78);
    const lw = Math.round(lh * LOGO_RATIO);
    // se le da al SVG su tamaño final (sin tocar los trazos) para que el navegador lo rasterice
    // nítido; Firefox no dibuja en canvas un SVG que no trae width/height
    fetch(LOGO)
      .then((r) => r.text())
      .then((svg) => {
        if (!alive) return;
        url = URL.createObjectURL(new Blob([svg.replace("<svg ", `<svg width="${lw}" height="${lh}" `)], { type: "image/svg+xml" }));
        const img = new Image();
        img.onload = () => {
          if (!alive) return;
          const c = cv.getContext("2d")!;
          c.fillStyle = PARK.garageSign;
          c.fillRect(0, 0, cv.width, cv.height);
          c.drawImage(img, (cv.width - lw) / 2, (cv.height - lh) / 2, lw, lh);
          sign.needsUpdate = true;
          invalidate();
        };
        img.src = url;
      })
      .catch(() => {}); // sin logo, el letrero se queda crema
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [sign, invalidate]);
  const door = useMemo(() => {
    const t = kerbTexture().clone();
    t.needsUpdate = true;
    t.rotation = Math.PI / 2;
    t.repeat.set(4, 1);
    return t;
  }, []);

  const W = 18, H = 7, D = 9;
  return (
    <group
      position={[GARAGE.x, 0, GARAGE.z]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      <mesh position={[0, H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial color={PARK.garageWall} roughness={0.8} />
      </mesh>
      {/* techo */}
      <mesh position={[0, H + 0.25, 0.3]} castShadow>
        <boxGeometry args={[W + 1, 0.5, D + 1.4]} />
        <meshStandardMaterial color={PARK.garageRoof} roughness={0.7} />
      </mesh>
      {/* letrero */}
      <mesh position={[0, H + 1.9, D / 2 + 0.2]} castShadow>
        <boxGeometry args={[W - 2, 3.2, 0.3]} />
        <meshStandardMaterial color={PARK.garageRoof} />
      </mesh>
      <mesh position={[0, H + 1.9, D / 2 + 0.36]}>
        <planeGeometry args={[SIGN_W, SIGN_H]} />
        <meshStandardMaterial map={sign} emissive={LIGHT.signGlow} emissiveMap={sign} emissiveIntensity={0.35} />
      </mesh>
      {/* tres cortinas de pits */}
      {[-5.4, 0, 5.4].map((x) => (
        <group key={x} position={[x, 0, D / 2 + 0.02]}>
          <mesh position={[0, 2.4, 0]}>
            <planeGeometry args={[4.4, 4.8]} />
            <meshStandardMaterial color={PARK.curtain} metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[0, 5.1, 0.01]}>
            <planeGeometry args={[4.4, 0.5]} />
            <meshStandardMaterial map={door} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[0, 0.4 + i * 0.58, 0.012]}>
              <planeGeometry args={[4.4, 0.04]} />
              <meshBasicMaterial color={PARK.curtainRib} transparent opacity={0.18} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ---------- decoración: todo en instancias ----------

const geos = {
  trunk: () => new THREE.CylinderGeometry(0.16, 0.22, 1.8, 8),
  crown: () => new THREE.IcosahedronGeometry(1.5, 0),
  crown2: () => new THREE.IcosahedronGeometry(0.95, 0),
  coneBase: () => new THREE.BoxGeometry(0.5, 0.06, 0.5),
  cone: () => new THREE.ConeGeometry(0.2, 0.7, 16),
  coneBand: () => new THREE.CylinderGeometry(0.13, 0.15, 0.12, 16),
  tire: () => new THREE.TorusGeometry(0.42, 0.17, 12, 28),
  pole: () => new THREE.CylinderGeometry(0.07, 0.09, 5, 8),
  bulb: () => new THREE.SphereGeometry(0.28, 16, 12),
};
const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

/** Pieza de un objeto colocada en varios lugares: matriz del lugar × matriz local de la pieza. */
const place = (spots: THREE.Matrix4[], local: THREE.Matrix4) => spots.map((m) => m.clone().multiply(local));

export function Decor({ trees: treeCount }: { trees: number }) {
  const d = useMemo(() => {
    const r = rng(7);
    const trees: THREE.Matrix4[] = [];
    // anillo de árboles alrededor del parque (en celular, menos)
    for (let i = 0; i < treeCount; i++) {
      const a = (i / treeCount) * Math.PI * 2 + r() * 0.1;
      const rx = 52 + r() * 10, rz = 40 + r() * 8;
      trees.push(mat4(Math.cos(a) * rx - 2, 0, Math.sin(a) * rz - 4, 0, 0, 0, 0.9 + r() * 0.7));
    }
    // algunos entre los greens
    for (const [x, z, sc] of [[-40, -3, 1.1], [38, -3, 1.2], [37, 20, 1], [-39, 22, 1.3]]) trees.push(mat4(x, 0, z, 0, 0, 0, sc));
    const cones = [
      [-35.5, 2.5], [-12.5, 2.5], [10.5, 2.5], [33.5, 2.5], [10.5, -21.5], [33.5, -21.5], [-12.5, -21.5],
      [-35, 18.5], [33.6, 18.5], [10.6, -6.2],
    ].map(([x, z]) => mat4(x, 0, z));
    const stacks: [number, number, number][] = [[-38.6, 1.4, 3], [36.8, 1.4, 4], [36.8, -23.4, 3], [-13.8, -24, 2], [8.6, 19.6, 3], [-36.8, 19.4, 2]];
    const tiresBlack: THREE.Matrix4[] = [], tiresRed: THREE.Matrix4[] = [];
    for (const [x, z, n] of stacks)
      for (let i = 0; i < n; i++) (i === n - 1 ? tiresRed : tiresBlack).push(mat4(x, 0.17 + i * 0.3, z, Math.PI / 2, 0, i * 0.4));
    const lamps = [[-36, -1], [-0.5, -1], [23, -1], [-0.5, -25], [35.5, -10]].map(([x, z]) => mat4(x, 0, z));

    return {
      trunk: place(trees, mat4(0, 0.9, 0)),
      crown: place(trees, mat4(0, 2.8, 0)),
      crown2: place(trees, mat4(0.5, 3.7, 0.2)),
      coneBase: place(cones, mat4(0, 0.03, 0)),
      cone: place(cones, mat4(0, 0.38, 0)),
      coneBand: place(cones, mat4(0, 0.4, 0)),
      tiresBlack,
      tiresRed,
      pole: place(lamps, mat4(0, 2.5, 0)),
      bulb: place(lamps, mat4(0, 5.05, 0)),
    };
  }, [treeCount]);

  const g = useMemo(
    () => Object.fromEntries(Object.entries(geos).map(([k, f]) => [k, f()])) as unknown as Record<keyof typeof geos, THREE.BufferGeometry>,
    [],
  );
  const m = useMemo(
    () => ({
      trunk: std({ color: PARK.trunk, roughness: 1 }),
      crown: std({ color: PARK.crown, roughness: 0.9, flatShading: true }),
      crown2: std({ color: PARK.crown2, roughness: 0.9, flatShading: true }),
      coneBase: std({ color: PARK.coneBase }),
      cone: std({ color: PARK.cone, roughness: 0.6 }),
      coneBand: std({ color: PARK.coneBand }),
      tireBlack: std({ color: PARK.tire, roughness: 0.85 }),
      tireRed: std({ color: PARK.tireAccent, roughness: 0.85 }),
      pole: std({ color: PARK.lampPole, metalness: 0.6, roughness: 0.4 }),
      bulb: std({ color: PARK.bulb, emissive: PARK.bulbGlow, emissiveIntensity: 1.4 }),
    }),
    [],
  );

  return (
    <>
      <Instanced geometry={g.trunk} material={m.trunk} matrices={d.trunk} castShadow />
      <Instanced geometry={g.crown} material={m.crown} matrices={d.crown} castShadow />
      <Instanced geometry={g.crown2} material={m.crown2} matrices={d.crown2} castShadow />
      <Instanced geometry={g.coneBase} material={m.coneBase} matrices={d.coneBase} />
      <Instanced geometry={g.cone} material={m.cone} matrices={d.cone} castShadow />
      <Instanced geometry={g.coneBand} material={m.coneBand} matrices={d.coneBand} />
      <Instanced geometry={g.tire} material={m.tireBlack} matrices={d.tiresBlack} castShadow />
      <Instanced geometry={g.tire} material={m.tireRed} matrices={d.tiresRed} castShadow />
      <Instanced geometry={g.pole} material={m.pole} matrices={d.pole} castShadow />
      <Instanced geometry={g.bulb} material={m.bulb} matrices={d.bulb} />
    </>
  );
}
