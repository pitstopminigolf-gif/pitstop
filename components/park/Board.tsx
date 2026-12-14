"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import type { Section } from "@/content/sections";
import { BOARD, boardPos } from "@/lib/world";
import { FONTS, LIGHT, PARK } from "@/lib/brand-tokens";
import { signTexture } from "@/lib/textures";

/** Cara del letrero: solo el número del hoyo y el nombre de la sección, centrados y grandes,
 *  en crema (Passion One) sobre verde. */
function faceTexture(section: Section, fontsReady: boolean) {
  return signTexture(`board-${section.id}-${fontsReady}`, 1024, 640, (c, w, h) => {
    c.fillStyle = PARK.boardBg;
    c.fillRect(0, 0, w, h);
    // franja de piano arriba
    for (let x = 0; x < w; x += 64) {
      c.fillStyle = (x / 64) % 2 ? PARK.kerbCream : PARK.kerbRed;
      c.fillRect(x, 0, 64, 40);
    }
    c.fillStyle = PARK.boardTitle;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.font = `400 260px ${FONTS.display}`;
    c.fillText(String(section.hole), w / 2, 330);
    c.font = `400 130px ${FONTS.display}`;
    c.fillText(section.name.toUpperCase(), w / 2, 500, w - 112);
  });
}

const PIN_Y = BOARD.y + BOARD.h / 2 + 0.9; // un poco arriba del letrero
const PIN_MIN_Y = 44; // px desde arriba del parque: el globo completo (con su sombra) queda a la vista
const v = new THREE.Vector3();
const toScreen = (p: THREE.Vector3, camera: THREE.Camera, size: { width: number; height: number }) => {
  p.project(camera);
  return [(p.x + 1) * (size.width / 2), (1 - p.y) * (size.height / 2)] as [number, number];
};
/** Posición del globo en pantalla. Si la parte de arriba del letrero queda fuera (pasa con la cámara de
 *  juego), el globo se queda pegado al borde superior mientras se vea algo del letrero. */
function pinPosition(el: THREE.Object3D, camera: THREE.Camera, size: { width: number; height: number }) {
  const [x, y] = toScreen(v.setFromMatrixPosition(el.matrixWorld), camera, size);
  if (y >= PIN_MIN_Y) return [x, y];
  // borde inferior del letrero
  const [, bottom] = toScreen(v.setFromMatrixPosition(el.matrixWorld).setY(BOARD.y - BOARD.h / 2), camera, size);
  return [x, bottom > PIN_MIN_Y ? PIN_MIN_Y : y];
}

export default function Board({
  idx,
  section,
  fontsReady,
  onOpen,
  coarse,
  pinLayer,
}: {
  idx: number;
  section: Section;
  fontsReady: boolean;
  onOpen: () => void;
  coarse: boolean; // con dedo: zona de toque más grande que el letrero
  pinLayer: React.RefObject<HTMLElement | null>; // capa fija para los globos (ver Park)
}) {
  const p = boardPos(idx);
  const tex = useMemo(() => faceTexture(section, fontsReady), [section, fontsReady]);

  const postX = BOARD.w / 2 - 0.6;
  return (
    <group position={[p.x, 0, p.z]}>
      {[-postX, postX].map((x) => (
        <mesh key={x} position={[x, (BOARD.y - BOARD.h / 2) / 2, -0.1]} castShadow>
          <boxGeometry args={[0.22, BOARD.y - BOARD.h / 2, 0.22]} />
          <meshStandardMaterial color={PARK.boardFrame} metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, BOARD.y, -0.12]} castShadow receiveShadow>
        <boxGeometry args={[BOARD.w + 0.3, BOARD.h + 0.3, 0.18]} />
        <meshStandardMaterial color={PARK.boardFrame} roughness={0.6} />
      </mesh>
      <group
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <mesh position={[0, BOARD.y, -0.02]}>
          <planeGeometry args={[BOARD.w, BOARD.h]} />
          <meshStandardMaterial map={tex} roughness={0.7} emissive={LIGHT.signGlow} emissiveMap={tex} emissiveIntensity={0.18} side={THREE.FrontSide} />
        </mesh>
        {/* con el dedo: también cuentan los postes y un margen alrededor */}
        {coarse && (
          <mesh position={[0, (BOARD.y + BOARD.h / 2 + 0.6) / 2, 0]} visible={false}>
            <boxGeometry args={[BOARD.w + 2, BOARD.y + BOARD.h / 2 + 0.6, 1.6]} />
          </mesh>
        )}
      </group>

      {/* globo flotante: tamaño fijo en pantalla; el rebote es solo CSS (el canvas no se redibuja) */}
      <Html position={[0, PIN_Y, 0]} center zIndexRange={[20, 0]} wrapperClass="pin-wrap" calculatePosition={pinPosition} portal={pinLayer as React.RefObject<HTMLElement>}>
        <button
          type="button"
          className="pin"
          style={{ "--i": idx } as React.CSSProperties}
          // el globo vive dentro del contenedor del canvas: sin esto, el clic también le llega al
          // letrero (u otro objeto) que está detrás
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          tabIndex={-1} // con teclado se usa la barra de navegación
        >
          <span className="pin-badge">{section.hole}</span>
          <span className="pin-label">{section.name}</span>
        </button>
        <span className="pin-shadow" style={{ "--i": idx } as React.CSSProperties} aria-hidden="true" />
      </Html>
    </group>
  );
}
