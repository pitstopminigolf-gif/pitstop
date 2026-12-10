"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { Section } from "@/content/sections";
import { BOARD, boardPos } from "@/lib/world";
import { FONTS, LIGHT, PARK } from "@/lib/brand-tokens";
import { signTexture } from "@/lib/textures";

/** Cara del letrero vista de lejos: número de hoyo y nombre en crema (Passion One) sobre verde. */
function faceTexture(section: Section, fontsReady: boolean) {
  return signTexture(`board-${section.id}-${fontsReady}`, 1024, 640, (c, w, h) => {
    c.fillStyle = PARK.boardBg;
    c.fillRect(0, 0, w, h);
    // franja de piano arriba
    for (let x = 0; x < w; x += 64) {
      c.fillStyle = (x / 64) % 2 ? PARK.kerbCream : PARK.kerbRed;
      c.fillRect(x, 0, 64, 40);
    }
    c.textBaseline = "alphabetic";
    c.fillStyle = PARK.boardTitle;
    c.font = `400 200px ${FONTS.display}`;
    const num = String(section.hole);
    c.fillText(num, 56, 228);
    const nameX = 56 + c.measureText(num).width + 36;
    c.font = `400 128px ${FONTS.display}`;
    c.fillText(section.name.toUpperCase(), nameX, 214, w - nameX - 56);
    // texto corrido sobre verde: negro
    c.fillStyle = PARK.boardText;
    c.font = `700 70px ${FONTS.text}`;
    // titular partido en líneas
    const words = section.title.split(" ");
    let line = "";
    let y = 340;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (c.measureText(test).width > w - 112 && line) {
        c.fillText(line, 56, y);
        line = word;
        y += 82;
      } else line = test;
    }
    c.fillText(line, 56, y);
    c.font = `400 40px ${FONTS.text}`;
    c.fillText("Toca el letrero para abrir", 56, h - 44);
  });
}

export default function Board({
  idx,
  section,
  fontsReady,
  onOpen,
  coarse,
}: {
  idx: number;
  section: Section;
  fontsReady: boolean;
  onOpen: () => void;
  coarse: boolean; // con dedo: zona de toque más grande que el letrero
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
    </group>
  );
}
