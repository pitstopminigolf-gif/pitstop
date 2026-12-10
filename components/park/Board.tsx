"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { Section } from "@/content/sections";
import { BOARD, boardPos } from "@/lib/world";
import { COLORS, signTexture } from "@/lib/textures";

const FONT = '"Anybody Variable", system-ui, sans-serif';

/** Cara del letrero vista de lejos: número de hoyo y nombre de la sección. */
function faceTexture(section: Section, fontsReady: boolean) {
  return signTexture(`board-${section.id}-${fontsReady}`, 1024, 640, (c, w, h) => {
    c.fillStyle = COLORS.pit;
    c.fillRect(0, 0, w, h);
    // franja de piano arriba
    for (let x = 0; x < w; x += 64) {
      c.fillStyle = (x / 64) % 2 ? COLORS.kerbWhite : COLORS.kerbRed;
      c.fillRect(x, 0, 64, 40);
    }
    c.fillStyle = COLORS.ink;
    c.fillRect(0, 40, w, 210);
    c.fillStyle = COLORS.pit;
    c.font = `900 150px ${FONT}`;
    c.textBaseline = "alphabetic";
    c.fillText(String(section.hole), 56, 208);
    c.fillStyle = COLORS.kerbWhite;
    c.font = `800 96px ${FONT}`;
    c.fillText(section.name, 190, 196);
    c.fillStyle = COLORS.ink;
    c.font = `850 78px ${FONT}`;
    // titular partido en líneas
    const words = section.title.split(" ");
    let line = "";
    let y = 350;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (c.measureText(test).width > w - 112 && line) {
        c.fillText(line, 56, y);
        line = word;
        y += 86;
      } else line = test;
    }
    c.fillText(line, 56, y);
    c.font = `600 40px ${FONT}`;
    c.fillText("Toca el letrero para abrir", 56, h - 44);
  });
}

export default function Board({
  idx,
  section,
  fontsReady,
  onOpen,
}: {
  idx: number;
  section: Section;
  fontsReady: boolean;
  onOpen: () => void;
}) {
  const p = boardPos(idx);
  const tex = useMemo(() => faceTexture(section, fontsReady), [section, fontsReady]);

  const postX = BOARD.w / 2 - 0.6;
  return (
    <group position={[p.x, 0, p.z]}>
      {[-postX, postX].map((x) => (
        <mesh key={x} position={[x, (BOARD.y - BOARD.h / 2) / 2, -0.1]} castShadow>
          <boxGeometry args={[0.22, BOARD.y - BOARD.h / 2, 0.22]} />
          <meshStandardMaterial color="#2b2f38" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, BOARD.y, -0.12]} castShadow receiveShadow>
        <boxGeometry args={[BOARD.w + 0.3, BOARD.h + 0.3, 0.18]} />
        <meshStandardMaterial color={COLORS.ink} roughness={0.6} />
      </mesh>
      <mesh
        position={[0, BOARD.y, -0.02]}
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <planeGeometry args={[BOARD.w, BOARD.h]} />
        <meshStandardMaterial map={tex} roughness={0.7} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.18} side={THREE.FrontSide} />
      </mesh>
    </group>
  );
}
