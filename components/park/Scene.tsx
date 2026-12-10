"use client";

import { useMemo } from "react";
import { Sky } from "@react-three/drei";
import { GARAGE } from "@/lib/world";
import { COLORS, asphaltTexture, kerbTexture, signTexture } from "@/lib/textures";

const FONT = '"Anybody Variable", system-ui, sans-serif';

/** Generador pseudoaleatorio estable para que la decoración no cambie entre visitas. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function Environment() {
  return (
    <>
      <Sky sunPosition={[60, 14, 30]} turbidity={6} rayleigh={1.4} mieCoefficient={0.006} mieDirectionalG={0.85} />
      <fog attach="fog" args={["#dbe8ee", 70, 260]} />
      <hemisphereLight args={["#e6f1ff", "#3a3f4a", 0.9]} />
      <directionalLight
        position={[40, 34, 22]}
        intensity={2.4}
        color="#fff0d6"
        castShadow
        shadow-mapSize={[2048, 2048]}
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
        <meshStandardMaterial color="#86b862" roughness={1} />
      </mesh>
      {/* plaza de concreto, como un pit lane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0, -3]} receiveShadow>
        <planeGeometry args={[84, 58]} />
        <meshStandardMaterial map={asphaltTexture()} roughness={0.92} />
      </mesh>
      {/* borde de la plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, -0.01, -3]} receiveShadow>
        <planeGeometry args={[85.6, 59.6]} />
        <meshStandardMaterial color="#f4f6f1" roughness={0.9} />
      </mesh>
    </>
  );
}

export function Garage({ fontsReady, onClick }: { fontsReady: boolean; onClick: () => void }) {
  const sign = useMemo(
    () =>
      signTexture(`garage-${fontsReady}`, 2048, 512, (c, w, h) => {
        c.fillStyle = COLORS.ink;
        c.fillRect(0, 0, w, h);
        c.fillStyle = COLORS.kerbWhite;
        c.font = `900 300px ${FONT}`;
        c.textBaseline = "middle";
        c.textAlign = "center";
        c.fillText("Pitstop", w / 2, h / 2 - 20);
        c.fillStyle = COLORS.pit;
        c.font = `700 72px ${FONT}`;
        c.fillText("minigolf", w / 2, h - 60);
        for (let x = 0; x < w; x += 64) {
          c.fillStyle = (x / 64) % 2 ? COLORS.kerbWhite : COLORS.kerbRed;
          c.fillRect(x, 0, 64, 26);
          c.fillRect(x, h - 26, 64, 26);
        }
      }),
    [fontsReady],
  );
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
        <meshStandardMaterial color="#e9ece6" roughness={0.8} />
      </mesh>
      {/* techo */}
      <mesh position={[0, H + 0.25, 0.3]} castShadow>
        <boxGeometry args={[W + 1, 0.5, D + 1.4]} />
        <meshStandardMaterial color={COLORS.ink} roughness={0.7} />
      </mesh>
      {/* letrero */}
      <mesh position={[0, H + 1.9, D / 2 + 0.2]} castShadow>
        <boxGeometry args={[W - 2, 3.2, 0.3]} />
        <meshStandardMaterial color={COLORS.ink} />
      </mesh>
      <mesh position={[0, H + 1.9, D / 2 + 0.36]}>
        <planeGeometry args={[W - 2.4, 2.9]} />
        <meshStandardMaterial map={sign} emissive="#ffffff" emissiveMap={sign} emissiveIntensity={0.35} />
      </mesh>
      {/* tres cortinas de pits */}
      {[-5.4, 0, 5.4].map((x) => (
        <group key={x} position={[x, 0, D / 2 + 0.02]}>
          <mesh position={[0, 2.4, 0]}>
            <planeGeometry args={[4.4, 4.8]} />
            <meshStandardMaterial color="#c9cdc5" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[0, 5.1, 0.01]}>
            <planeGeometry args={[4.4, 0.5]} />
            <meshStandardMaterial map={door} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[0, 0.4 + i * 0.58, 0.012]}>
              <planeGeometry args={[4.4, 0.04]} />
              <meshBasicMaterial color="#9aa097" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Tree({ x, z, s }: { x: number; z: number; s: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 1.8, 8]} />
        <meshStandardMaterial color="#6b4a2f" roughness={1} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#2f7d3e" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.5, 3.7, 0.2]} castShadow>
        <icosahedronGeometry args={[0.95, 0]} />
        <meshStandardMaterial color="#3e9b4f" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function Cone({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.5, 0.06, 0.5]} />
        <meshStandardMaterial color="#e2571e" />
      </mesh>
      <mesh position={[0, 0.38, 0]} castShadow>
        <coneGeometry args={[0.2, 0.7, 16]} />
        <meshStandardMaterial color="#ff6a2a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.12, 16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function TireStack({ x, z, n }: { x: number; z: number; n: number }) {
  return (
    <group position={[x, 0, z]}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[0, 0.17 + i * 0.3, 0]} rotation={[Math.PI / 2, 0, i * 0.4]} castShadow>
          <torusGeometry args={[0.42, 0.17, 12, 28]} />
          <meshStandardMaterial color={i === n - 1 ? COLORS.kerbRed : "#1c1e23"} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function Lamp({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 5, 8]} />
        <meshStandardMaterial color="#2b2f38" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 5.05, 0]}>
        <sphereGeometry args={[0.28, 16, 12]} />
        <meshStandardMaterial color="#fff6dc" emissive="#ffe8a8" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

export function Decor() {
  const items = useMemo(() => {
    const r = rng(7);
    const trees: { x: number; z: number; s: number }[] = [];
    // anillo de árboles alrededor del parque
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + r() * 0.1;
      const rx = 52 + r() * 10, rz = 40 + r() * 8;
      trees.push({ x: Math.cos(a) * rx - 2, z: Math.sin(a) * rz - 4, s: 0.9 + r() * 0.7 });
    }
    // algunos entre los greens
    trees.push({ x: -40, z: -3, s: 1.1 }, { x: 38, z: -3, s: 1.2 }, { x: 37, z: 20, s: 1 }, { x: -39, z: 22, s: 1.3 });
    const cones = [
      [-35.5, 2.5], [-12.5, 2.5], [10.5, 2.5], [33.5, 2.5], [10.5, -21.5], [33.5, -21.5], [-12.5, -21.5],
      [-35, 18.5], [33.6, 18.5], [10.6, -6.2],
    ];
    const tires: [number, number, number][] = [[-38.6, 1.4, 3], [36.8, 1.4, 4], [36.8, -23.4, 3], [-13.8, -24, 2], [8.6, 19.6, 3], [-36.8, 19.4, 2]];
    const lamps = [[-36, -1], [-0.5, -1], [23, -1], [-0.5, -25], [35.5, -10]];
    return { trees, cones, tires, lamps };
  }, []);
  return (
    <>
      {items.trees.map((t, i) => (
        <Tree key={i} {...t} />
      ))}
      {items.cones.map(([x, z], i) => (
        <Cone key={i} x={x} z={z} />
      ))}
      {items.tires.map(([x, z, n], i) => (
        <TireStack key={i} x={x} z={z} n={n} />
      ))}
      {items.lamps.map(([x, z], i) => (
        <Lamp key={i} x={x} z={z} />
      ))}
    </>
  );
}
