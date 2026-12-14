"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HOLES } from "@/lib/holes";
import { BALL_R, MAX_SHOT, segmentsOf, speed, step } from "@/lib/physics";
import { BALL_Y, BOARD, S, TURF_TOP, boardPos, toWorld } from "@/lib/world";
import { PARK } from "@/lib/brand-tokens";
import { parkView } from "@/lib/viewport";
import type { SimState } from "./sim";

const DOTS = 12;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerpAngle = (a: number, b: number, k: number) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
};
// la fuerza va de crema (suave) a rojo (a tope)
const POWER_LOW = new THREE.Color(PARK.powerLow);
const POWER_HIGH = new THREE.Color(PARK.powerHigh);

export default function Player({
  sim,
  onSunk,
  onWater,
  onIntroDone,
  onShot,
}: {
  sim: React.RefObject<SimState>;
  onSunk: (hole: number) => void;
  onWater: () => void;
  onIntroDone: () => void;
  onShot: () => void;
}) {
  const { camera, gl, size } = useThree();
  const ball = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const dots = useRef<THREE.Group>(null);
  const segs = useMemo(() => HOLES.map(segmentsOf), []);

  const rig = useRef({
    pos: new THREE.Vector3(-10, 38, 48),
    look: new THREE.Vector3(-14, 0, -4),
    angle: 0,
    acc: 0,
    drag: null as null | { sx: number; sy: number; start: THREE.Vector3; moved: boolean },
    sunkSent: false,
  });

  // ---------- entrada ----------
  useEffect(() => {
    const el = gl.domElement;
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TURF_TOP);
    const ground = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const out = new THREE.Vector3();
      return ray.ray.intersectPlane(plane, out) ? out : null;
    };
    const ready = () => {
      const s = sim.current!;
      return s.mode === "play" && !s.moving && !s.sinking && !s.splashing;
    };
    const shoot = () => {
      const s = sim.current!;
      s.ball.v = {
        x: Math.cos(s.aimAngle) * s.aimPower * MAX_SHOT,
        y: Math.sin(s.aimAngle) * s.aimPower * MAX_SHOT,
      };
      s.rest = { ...s.ball.p };
      s.moving = true;
      s.aiming = false;
      onShot();
    };

    const down = (e: PointerEvent) => {
      if (!ready() || e.button !== 0) return;
      const p = ground(e.clientX, e.clientY);
      if (!p) return;
      rig.current.drag = { sx: e.clientX, sy: e.clientY, start: p, moved: false };
    };
    const move = (e: PointerEvent) => {
      const d = rig.current.drag;
      if (!d) return;
      const px = Math.hypot(e.clientX - d.sx, e.clientY - d.sy);
      if (!d.moved && px < 8) return;
      d.moved = true;
      el.setPointerCapture?.(e.pointerId);
      // la fuerza se mide en pantalla: el mismo gesto da la misma fuerza en un celular y en un monitor
      const full = Math.max(160, Math.min(window.innerWidth, window.innerHeight) * 0.42);
      const cancel = Math.max(22, full * 0.12); // regresar el dedo cerca del inicio cancela el tiro
      const s = sim.current!;
      s.aimPower = Math.min(1, Math.max(0, px - cancel) / (full - cancel));
      s.aiming = px > cancel;
      const p = ground(e.clientX, e.clientY);
      if (!p) return;
      const dx = d.start.x - p.x;
      const dz = d.start.z - p.z;
      if (s.aiming && Math.hypot(dx, dz) > 0.05) s.aimAngle = Math.atan2(dz, dx);
    };
    const up = () => {
      const d = rig.current.drag;
      rig.current.drag = null;
      const s = sim.current!;
      if (!d || !d.moved) return;
      if (s.aiming && ready()) shoot();
      s.aiming = false;
    };
    const key = (e: KeyboardEvent) => {
      if (!ready()) return;
      // Enter o espacio sobre un link o botón de la interfaz no tiran la bola
      if ((e.target as HTMLElement)?.closest?.("a, button, input, textarea, select, [role=dialog]")) return;
      const s = sim.current!;
      let used = true;
      if (e.key === "ArrowLeft") s.aimAngle -= e.shiftKey ? 0.02 : 0.07;
      else if (e.key === "ArrowRight") s.aimAngle += e.shiftKey ? 0.02 : 0.07;
      else if (e.key === "ArrowUp") s.aimPower = Math.min(1, s.aimPower + 0.05);
      else if (e.key === "ArrowDown") s.aimPower = Math.max(0.05, s.aimPower - 0.05);
      else if (e.key === "Enter" || e.key === " ") {
        if (s.aiming) shoot();
        else s.aiming = true;
      } else used = false;
      if (used) {
        e.preventDefault();
        if (e.key.startsWith("Arrow")) {
          s.aiming = true;
          if (s.aimPower < 0.05) s.aimPower = 0.45;
        }
      }
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", key);
    };
  }, [camera, gl, sim, onShot]);

  // ---------- física, bola, cámara ----------
  useFrame((_, rawDt) => {
    const s = sim.current;
    if (!s) return;
    const dt = Math.min(rawDt, 1 / 20);
    const R = rig.current;
    const hole = HOLES[s.hole];

    // física a 60 Hz fijos
    R.acc += dt;
    while (R.acc >= 1 / 60) {
      R.acc -= 1 / 60;
      s.t += 1 / 60;
      if (s.moving && !s.sinking && !s.splashing) {
        const ev = step(s.ball, hole, segs[s.hole], s.t);
        if (ev.bumper) {
          (hole.bumpers ?? []).forEach((b, i) => {
            if (Math.hypot(b.c.x - s.ball.p.x, b.c.y - s.ball.p.y) < b.r + BALL_R + 3) s.bumperHit[i] = s.t;
          });
        }
        if (ev.water) {
          s.splashing = 0.0001;
          onWater();
        } else if (ev.sunk) {
          s.sinking = 0.0001;
          R.sunkSent = false;
          s.ball.v = { x: 0, y: 0 };
        } else if (speed(s.ball) < 0.06) {
          s.ball.v = { x: 0, y: 0 };
          s.moving = false;
          s.rest = { ...s.ball.p };
          s.aimAngle = Math.atan2(hole.cup.y - s.ball.p.y, hole.cup.x - s.ball.p.x);
        }
      }
    }

    if (s.splashing) {
      s.splashing += dt;
      if (s.splashing > 0.8) {
        s.ball.p = { ...s.rest };
        s.ball.v = { x: 0, y: 0 };
        s.splashing = 0;
        s.moving = false;
      }
    }
    if (s.sinking) {
      s.sinking += dt;
      s.ball.p.x += (hole.cup.x - s.ball.p.x) * Math.min(1, dt * 12);
      s.ball.p.y += (hole.cup.y - s.ball.p.y) * Math.min(1, dt * 12);
      if (s.sinking > 0.9 && !R.sunkSent) {
        R.sunkSent = true;
        onSunk(s.hole);
      }
    }

    // bola
    const w = toWorld(s.hole, s.ball.p);
    const b = ball.current;
    if (b) {
      const sink = s.sinking ? Math.min(1, s.sinking / 0.35) : 0;
      b.visible = !s.splashing && sink < 1;
      b.position.set(w.x, BALL_Y - sink * 0.3, w.z);
      b.scale.setScalar(1 - sink * 0.4);
      // rodar según la velocidad
      const vx = s.ball.v.x * S * 60, vz = s.ball.v.y * S * 60;
      const v = Math.hypot(vx, vz);
      if (v > 0.001) {
        const axis = new THREE.Vector3(vz, 0, -vx).normalize();
        b.rotateOnWorldAxis(axis, (v * dt) / (BALL_R * S));
      }
    }

    // mira
    const ready = s.mode === "play" && !s.moving && !s.sinking && !s.splashing;
    const showAim = ready && s.aiming;
    if (dots.current) {
      dots.current.visible = showAim;
      if (showAim) {
        const L = 0.6 + s.aimPower * 5;
        dots.current.children.forEach((d, i) => {
          const k = 0.35 + (i / (DOTS - 1)) * L;
          d.position.set(w.x + Math.cos(s.aimAngle) * k, BALL_Y - 0.08, w.z + Math.sin(s.aimAngle) * k);
        });
      }
    }
    if (ring.current) {
      ring.current.visible = showAim;
      if (showAim) {
        ring.current.position.set(w.x, TURF_TOP + 0.01, w.z);
        ring.current.geometry.dispose();
        ring.current.geometry = new THREE.RingGeometry(0.42, 0.56, 40, 1, Math.PI * 0.75, Math.PI * 1.5 * Math.max(0.02, s.aimPower));
        (ring.current.material as THREE.MeshBasicMaterial).color.lerpColors(POWER_LOW, POWER_HIGH, s.aimPower);
      }
    }
    if (pulse.current) {
      pulse.current.visible = ready && !s.aiming;
      pulse.current.position.set(w.x, TURF_TOP + 0.01, w.z);
      const k = 1 + ((Math.sin(s.t * 3) + 1) / 2) * 0.35;
      pulse.current.scale.setScalar(k);
    }

    // ---------- cámara ----------
    const narrow = size.width / size.height < 0.8;
    const fov = (camera as THREE.PerspectiveCamera).fov;
    const tanH = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    if (!R.drag) R.angle = lerpAngle(R.angle, s.aimAngle, 1 - Math.exp(-dt * 4));

    let pos: THREE.Vector3;
    let look: THREE.Vector3;
    if (s.mode === "read") {
      // el letrero queda centrado detrás del modal y llena ~70 % del ancho visible
      const aspect = size.width / size.height;
      // tope de 20 m: las filas de letreros están a 24 m y más lejos otro letrero taparía la vista
      const dist = Math.min(20, Math.max(BOARD.w / (2 * tanH * aspect * 0.7), BOARD.h / (2 * tanH * 0.8)));
      const bp = boardPos(s.read);
      pos = new THREE.Vector3(bp.x, BOARD.y + 0.4, bp.z + dist);
      look = new THREE.Vector3(bp.x, BOARD.y, bp.z);
    } else {
      // detrás de la bola, mirando hacia donde se va a tirar
      const dist = narrow ? 10 : 7;
      const h = narrow ? 6.5 : 4.2;
      const cx = Math.cos(R.angle), cz = Math.sin(R.angle);
      const bx = s.sinking ? toWorld(s.hole, hole.cup).x : w.x;
      const bz = s.sinking ? toWorld(s.hole, hole.cup).z : w.z;
      pos = new THREE.Vector3(bx - cx * dist, h, bz - cz * dist);
      look = new THREE.Vector3(bx + cx * 2.5, 0, bz + cz * 2.5);
    }

    if (s.mode === "intro") {
      s.introT += dt;
      const k = ease(Math.min(1, Math.max(0, (s.introT - 0.5) / 3.4)));
      const from = new THREE.Vector3(-6, 30, 40);
      const fromLook = new THREE.Vector3(-22, 2, -12);
      R.pos.lerpVectors(from, pos, k);
      R.look.lerpVectors(fromLook, look, k);
      if (k >= 1) onIntroDone();
    } else {
      const f = 1 - Math.exp(-dt * (s.mode === "read" ? 2.4 : 3));
      R.pos.lerp(pos, f);
      R.look.lerp(look, f);
    }
    // ¿falta mover la cámara? mientras sí, se sigue dibujando (frameloop "demand")
    s.settling =
      s.mode === "intro" ||
      R.pos.distanceToSquared(pos) > 1e-4 || // 1 cm
      R.look.distanceToSquared(look) > 1e-4 ||
      (!R.drag && Math.abs(lerpAngle(R.angle, s.aimAngle, 1) - R.angle) > 1e-3);
    camera.position.copy(R.pos);
    camera.lookAt(R.look);
  });

  // ---------- puente con el modal (efecto FLIP desde el letrero) ----------
  useEffect(() => {
    const v = new THREE.Vector3();
    parkView.boardRect = (i) => {
      const bp = boardPos(i);
      const r = gl.domElement.getBoundingClientRect();
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        v.set(bp.x + (dx * BOARD.w) / 2, BOARD.y + (dy * BOARD.h) / 2, bp.z).project(camera);
        if (v.z > 1) return null; // detrás de la cámara
        const x = r.left + ((v.x + 1) / 2) * r.width;
        const y = r.top + ((1 - v.y) / 2) * r.height;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (x1 < r.left || x0 > r.right || y1 < r.top || y0 > r.bottom) return null; // fuera de pantalla
      return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
    };
    parkView.arrived = () => {
      const s = sim.current;
      return !!s && s.mode === "read" && !s.settling;
    };
    return () => {
      parkView.boardRect = () => null;
      parkView.arrived = () => false;
    };
  }, [camera, gl, sim]);

  return (
    <>
      <mesh ref={ball} castShadow>
        <sphereGeometry args={[BALL_R * S, 24, 16]} />
        <meshStandardMaterial color={PARK.ball} roughness={0.35} />
      </mesh>
      <group ref={dots}>
        {Array.from({ length: DOTS }, (_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.045, 8, 6]} />
            <meshBasicMaterial color={PARK.aim} transparent opacity={0.9 - (i / DOTS) * 0.6} />
          </mesh>
        ))}
      </group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.56, 40]} />
        <meshBasicMaterial color={PARK.aim} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={pulse} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.36, 40]} />
        <meshBasicMaterial color={PARK.aim} transparent opacity={0.8} />
      </mesh>
    </>
  );
}
