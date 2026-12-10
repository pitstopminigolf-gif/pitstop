"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { HOLES, type Rect, type Vec } from "@/lib/holes";
import { CUP_R, KERB_W, segmentsOf } from "@/lib/physics";
import { PLACE, S, TURF_TOP } from "@/lib/world";
import { COLORS, checkerTexture, chevronTexture, kerbTexture, sandTexture, turfTexture, waterTexture } from "@/lib/textures";
import type { SimState } from "./sim";

const KERB_H = 0.34;
// los bloques quedan unos milímetros abajo de la tapa de las bardas para que sus caras no coincidan
const BLOCK_TOP = KERB_H - 0.008;
// remate en cada vértice: un poco más ancho y alto que la barda, tapa la unión entre bardas
const POST_W = KERB_W * S * 1.3;
const POST_H = KERB_H + 0.06;

function shapeOf(pts: Vec[]) {
  const s = new THREE.Shape();
  pts.forEach((p, i) => (i ? s.lineTo(p.x * S, p.y * S) : s.moveTo(p.x * S, p.y * S)));
  s.closePath();
  return s;
}

/** Extruye un polígono del green hacia abajo desde y = 0, con la cara superior hacia arriba. */
function slab(pts: Vec[], depth: number) {
  const g = new THREE.ExtrudeGeometry(shapeOf(pts), { depth, bevelEnabled: false });
  g.rotateX(Math.PI / 2);
  return g;
}

function Kerb({ a, b }: { a: Vec; b: Vec }) {
  const ax = a.x * S, az = a.y * S, bx = b.x * S, bz = b.y * S;
  const len = Math.hypot(bx - ax, bz - az); // exacto: las esquinas las tapa el remate
  const tex = useMemo(() => {
    const t = kerbTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(len / 0.64, 1);
    return t;
  }, [len]);
  return (
    <mesh
      position={[(ax + bx) / 2, KERB_H / 2, (az + bz) / 2]}
      rotation={[0, -Math.atan2(bz - az, bx - ax), 0]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[len, KERB_H, KERB_W * S]} />
      <meshStandardMaterial map={tex} roughness={0.55} />
    </mesh>
  );
}

/** Remates de las esquinas: uno por vértice, sin repetir los que comparten dos bardas. */
function Posts({ segs }: { segs: [Vec, Vec][] }) {
  const pts = useMemo(() => {
    const seen = new Map<string, Vec>();
    for (const [a, b] of segs) for (const p of [a, b]) seen.set(`${p.x},${p.y}`, p);
    return [...seen.values()];
  }, [segs]);
  const geo = useMemo(() => new THREE.BoxGeometry(POST_W, POST_H, POST_W), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: COLORS.kerbWhite, roughness: 0.55 }), []);
  return pts.map((p) => (
    <mesh key={`${p.x},${p.y}`} geometry={geo} material={mat} position={[p.x * S, POST_H / 2, p.y * S]} castShadow receiveShadow />
  ));
}

function Patch({ r, y, children }: { r: Rect; y: number; children: React.ReactNode }) {
  return (
    <mesh position={[(r.x + r.w / 2) * S, y, (r.y + r.h / 2) * S]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[r.w * S, r.h * S]} />
      {children}
    </mesh>
  );
}

export default function Green({
  idx,
  sim,
  onFlag,
}: {
  idx: number;
  sim: React.RefObject<SimState>;
  onFlag: (i: number) => void;
}) {
  const hole = HOLES[idx];
  const P = PLACE[idx];
  const segs = useMemo(() => segmentsOf(hole), [hole]);
  const turf = useMemo(() => slab(hole.fairway, 0.5), [hole]);
  const blocks = useMemo(() => (hole.blocks ?? []).map((b) => slab(b, 0.5)), [hole]);
  const turfMat = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ map: turfTexture(), roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ color: "#245f30", roughness: 1 }),
    ],
    [],
  );

  const spinner = useRef<THREE.Group>(null);
  const flag = useRef<THREE.Mesh>(null);
  const bumpers = useRef<(THREE.Mesh | null)[]>([]);
  const boostTex = useMemo(
    () =>
      (hole.boosts ?? []).map((b) => {
        const t = chevronTexture().clone();
        t.needsUpdate = true;
        const along = (b.dir.x ? b.rect.w : b.rect.h) * S;
        const across = (b.dir.x ? b.rect.h : b.rect.w) * S;
        t.repeat.set(along / 1.1, across / across);
        return t;
      }),
    [hole],
  );

  useFrame((_, dt) => {
    const s = sim.current;
    if (!s) return;
    if (spinner.current && hole.spinner) spinner.current.rotation.y = -s.t * hole.spinner.speed;
    if (flag.current) flag.current.rotation.y = Math.sin(s.t * 3 + idx) * 0.25;
    boostTex.forEach((t) => (t.offset.x -= dt * 1.4));
    (hole.bumpers ?? []).forEach((_, i) => {
      const m = bumpers.current[i];
      if (!m) return;
      const since = s.t - (s.hole === idx ? s.bumperHit[i] ?? -9 : -9);
      const k = since < 0.2 ? 1 + 0.15 * (1 - since / 0.2) : 1;
      m.scale.setScalar(k);
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = since < 0.2 ? 1.2 : 0;
    });
  });

  const cup = hole.cup;

  return (
    <group position={[P.x, 0, P.z]}>
      {/* pasto */}
      <mesh geometry={turf} material={turfMat} position={[0, TURF_TOP, 0]} receiveShadow />
      {/* agua y arena hundidas apenas en el pasto */}
      {(hole.water ?? []).map((r, i) => (
        <Patch key={`w${i}`} r={r} y={TURF_TOP + 0.004}>
          <meshStandardMaterial map={waterTexture()} roughness={0.15} metalness={0.1} />
        </Patch>
      ))}
      {(hole.sand ?? []).map((r, i) => (
        <Patch key={`s${i}`} r={r} y={TURF_TOP + 0.004}>
          <meshStandardMaterial map={sandTexture()} roughness={1} />
        </Patch>
      ))}
      {(hole.boosts ?? []).map((b, i) => (
        <mesh
          key={`b${i}`}
          position={[(b.rect.x + b.rect.w / 2) * S, TURF_TOP + 0.006, (b.rect.y + b.rect.h / 2) * S]}
          rotation={[-Math.PI / 2, 0, -Math.atan2(b.dir.y, b.dir.x)]}
        >
          <planeGeometry args={[(b.dir.x ? b.rect.w : b.rect.h) * S, (b.dir.x ? b.rect.h : b.rect.w) * S]} />
          <meshStandardMaterial map={boostTex[i]} transparent emissive={COLORS.pit} emissiveIntensity={0.15} emissiveMap={boostTex[i]} />
        </mesh>
      ))}

      {/* obstáculos */}
      {blocks.map((g, i) => (
        <mesh key={`k${i}`} geometry={g} position={[0, BLOCK_TOP, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={COLORS.turfDark} roughness={1} />
        </mesh>
      ))}
      {segs.map(([a, b], i) => (
        <Kerb key={i} a={a} b={b} />
      ))}
      <Posts segs={segs} />

      {/* llantas */}
      {(hole.bumpers ?? []).map((b, i) => (
        <group key={`t${i}`} position={[b.c.x * S, 0, b.c.y * S]}>
          {[0.16, 0.42].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[b.r * S * 0.72, b.r * S * 0.3, 14, 32]} />
              <meshStandardMaterial color="#1c1e23" roughness={0.85} />
            </mesh>
          ))}
          <mesh ref={(m) => void (bumpers.current[i] = m)} position={[0, 0.3, 0]}>
            <cylinderGeometry args={[b.r * S * 0.42, b.r * S * 0.42, 0.5, 24]} />
            <meshStandardMaterial color={COLORS.pit} emissive={COLORS.pit} emissiveIntensity={0} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* barra giratoria */}
      {hole.spinner && (
        <group ref={spinner} position={[hole.spinner.c.x * S, 0, hole.spinner.c.y * S]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[hole.spinner.len * 2 * S + 0.3, 0.3, 0.32]} />
            <meshStandardMaterial map={kerbTexture()} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.5, 20]} />
            <meshStandardMaterial color={COLORS.pit} roughness={0.4} metalness={0.3} />
          </mesh>
        </group>
      )}

      {/* tee */}
      <mesh position={[hole.tee.x * S, TURF_TOP + 0.003, hole.tee.y * S]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.32, 24]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.3} />
      </mesh>

      {/* hoyo y bandera */}
      <group position={[cup.x * S, TURF_TOP, cup.y * S]}>
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[CUP_R * S, 28]} />
          <meshBasicMaterial color="#07080a" />
        </mesh>
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[CUP_R * S, CUP_R * S + 0.07, 28]} />
          <meshStandardMaterial color="#dfe3da" />
        </mesh>
        <group
          onClick={(e) => {
            e.stopPropagation();
            onFlag(idx);
          }}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "")}
        >
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 1.8, 8]} />
            <meshStandardMaterial color="#e8ebe4" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh ref={flag} position={[0, 1.55, 0]} castShadow>
            <planeGeometry args={[0.001, 0.001]} />
            <meshBasicMaterial visible={false} />
            <mesh position={[0.36, 0, 0]}>
              <planeGeometry args={[0.72, 0.5]} />
              <meshStandardMaterial map={checkerTexture()} side={THREE.DoubleSide} />
            </mesh>
          </mesh>
          {/* zona de clic más generosa */}
          <mesh position={[0.2, 1.1, 0]} visible={false}>
            <boxGeometry args={[1.2, 2.4, 1.2]} />
          </mesh>
        </group>
      </group>

      {/* líneas de pit box pintadas en el asfalto alrededor del green */}
      <PitBox idx={idx} />
    </group>
  );
}

function PitBox({ idx }: { idx: number }) {
  const geo = useMemo(() => {
    const pts = HOLES[idx].fairway;
    const xs = pts.map((p) => p.x * S), zs = pts.map((p) => p.y * S);
    const x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, z0 = Math.min(...zs) - 1, z1 = Math.max(...zs) + 1;
    const out: THREE.Vector3[] = [];
    const dash = (ax: number, az: number, bx: number, bz: number) => {
      const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 0.9);
      for (let i = 0; i < n; i += 2) {
        const t0 = i / n, t1 = (i + 1) / n;
        out.push(new THREE.Vector3(ax + (bx - ax) * t0, 0.012, az + (bz - az) * t0));
        out.push(new THREE.Vector3(ax + (bx - ax) * t1, 0.012, az + (bz - az) * t1));
      }
    };
    dash(x0, z0, x1, z0);
    dash(x1, z0, x1, z1);
    dash(x1, z1, x0, z1);
    dash(x0, z1, x0, z0);
    return new THREE.BufferGeometry().setFromPoints(out);
  }, [idx]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#d99a00" />
    </lineSegments>
  );
}
