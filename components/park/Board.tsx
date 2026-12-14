"use client";

import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { PARQUE, type Section } from "@/content/sections";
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

const BUBBLE_Y = BOARD.y + BOARD.h / 2 + 0.25; // arriba del letrero: la colita apunta a su borde de arriba
const BUBBLE_BELOW = BOARD.y - BOARD.h / 2 - 0.15; // alternativa: debajo del letrero, colita hacia arriba
const BUBBLE_H = 44; // px: alto aproximado del globo, para saber si cabe completo en pantalla
const v = new THREE.Vector3();
const toScreen = (el: THREE.Object3D, y: number, camera: THREE.Camera, size: { width: number; height: number }) => {
  v.setFromMatrixPosition(el.matrixWorld).setY(y).project(camera);
  return [(v.x + 1) * (size.width / 2), (1 - v.y) * (size.height / 2)] as [number, number];
};

/** Posición del globo en pantalla: arriba del letrero; si ahí no cabe (con la cámara de juego la parte de
 *  arriba del letrero suele quedar fuera), debajo del letrero. Si tampoco, se oculta: nunca se pega al borde. */
function makeBubblePosition(anchor: React.RefObject<HTMLDivElement | null>) {
  return (el: THREE.Object3D, camera: THREE.Camera, size: { width: number; height: number }) => {
    const inX = (x: number) => x >= 0 && x <= size.width;
    const [x, y] = toScreen(el, BUBBLE_Y, camera, size);
    let side: "above" | "below" | null = null;
    let pos: [number, number] = [x, y];
    if (inX(x) && y >= BUBBLE_H && y <= size.height) side = "above";
    else {
      pos = toScreen(el, BUBBLE_BELOW, camera, size);
      if (inX(pos[0]) && pos[1] >= 0 && pos[1] <= size.height - BUBBLE_H) side = "below";
    }
    if (anchor.current && side) anchor.current.dataset.side = side;
    return side ? pos : [-10000, -10000];
  };
}

export default function Board({
  idx,
  section,
  fontsReady,
  onOpen,
  coarse,
  active,
  bubbleLayer,
}: {
  idx: number;
  section: Section;
  fontsReady: boolean;
  onOpen: () => void;
  coarse: boolean; // con dedo: zona de toque más grande que el letrero
  active: boolean; // la bola está en este hoyo: su letrero lleva el globo
  bubbleLayer: React.RefObject<HTMLElement | null>; // capa fija para el globo (ver Park)
}) {
  const p = boardPos(idx);
  const [hover, setHover] = useState(false);
  const bubbleAnchor = useRef<HTMLDivElement>(null);
  const bubblePosition = useMemo(() => makeBubblePosition(bubbleAnchor), []);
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
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
          if (!coarse) setHover(true); // leve realce en escritorio
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
          setHover(false);
        }}
      >
        <mesh position={[0, BOARD.y, -0.02]}>
          <planeGeometry args={[BOARD.w, BOARD.h]} />
          <meshStandardMaterial map={tex} roughness={0.7} emissive={LIGHT.signGlow} emissiveMap={tex} emissiveIntensity={hover ? 0.32 : 0.18} side={THREE.FrontSide} />
        </mesh>
        {/* con el dedo: también cuentan los postes y un margen alrededor */}
        {coarse && (
          <mesh position={[0, (BOARD.y + BOARD.h / 2 + 0.6) / 2, 0]} visible={false}>
            <boxGeometry args={[BOARD.w + 2, BOARD.y + BOARD.h / 2 + 0.6, 1.6]} />
          </mesh>
        )}
      </group>

      {/* globo de diálogo, solo en el letrero del hoyo activo: tamaño fijo en pantalla; flota solo con CSS */}
      {active && (
        <Html
          position={[0, BUBBLE_Y, 0]}
          zIndexRange={[20, 0]}
          wrapperClass="bubble-wrap"
          calculatePosition={bubblePosition}
          portal={bubbleLayer as React.RefObject<HTMLElement>}
        >
          <div ref={bubbleAnchor} className="bubble-anchor" data-side="above">
            <button
              type="button"
              className="bubble"
              // el globo vive junto al canvas: que el clic no le llegue también a lo que está detrás
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onOpen();
              }}
              tabIndex={-1} // con teclado se usa la barra de navegación
            >
              {coarse ? PARQUE.bubbleTouch : PARQUE.bubble}
              <span className="bubble-arrow" aria-hidden="true">
                ›
              </span>
            </button>
          </div>
        </Html>
      )}
    </group>
  );
}
