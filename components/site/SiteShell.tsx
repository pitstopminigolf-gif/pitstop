"use client";

// Vive en el layout raíz: el parque 3D y su estado no se reinician al cambiar de ruta.
// La ruta manda: en "/" se juega; en una sección, la cámara vuela a su letrero.

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { HOLES } from "@/lib/holes";
import { LOGO, SECTIONS, isPanelPath, pageOf, sectionIndexOf } from "@/content/sections";
import { rememberUtm } from "@/lib/lead-client";
import type { Mode, SimState } from "@/components/park/sim";
import NavBar from "./NavBar";
import { WhatsAppFab } from "./forms";

// El parque es 100 % WebGL: se carga solo en el navegador, y después de la primera pintura.
const Park = dynamic(() => import("@/components/park/Park"), { ssr: false });

const aimAt = (i: number, from = HOLES[i].tee) => Math.atan2(HOLES[i].cup.y - from.y, HOLES[i].cup.x - from.x);

const freshSim = (): SimState => ({
  t: 0,
  hole: 0,
  ball: { p: { ...HOLES[0].tee }, v: { x: 0, y: 0 } },
  rest: { ...HOLES[0].tee },
  moving: false,
  sinking: 0,
  splashing: 0,
  bumperHit: [],
  aimAngle: aimAt(0),
  aimPower: 0.45,
  aiming: false,
  mode: "intro",
  read: 0,
  introT: 0,
  settling: true,
});

type ParkCtx = {
  hole: number; // hoyo donde está la bola
  sunk: number | null; // hoyo recién embocado (su panel está abierto)
  playHole: (i: number) => void; // pone la bola en el tee de ese hoyo y vuelve a "/"
  closePanel: () => void;
};

const Ctx = createContext<ParkCtx | null>(null);
export const usePark = () => useContext(Ctx)!;

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const section = sectionIndexOf(pathname);
  const isPage = !!pageOf(pathname);
  const panelOpen = section >= 0 || isPage;

  const sim = useRef<SimState>(freshSim());
  const [mode, setModeState] = useState<Mode>("intro");
  const [hole, setHole] = useState(0);
  const [sunk, setSunk] = useState<number | null>(null);
  const [shots, setShots] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [parkOn, setParkOn] = useState(false); // ya se pidió el código del 3D
  const [parkReady, setParkReady] = useState(false); // ya se dibujó el primer cuadro

  // el 3D (three.js) se pide cuando la página ya cargó y el navegador está libre:
  // la barra y el panel pintan primero y la descarga no compite con ellos
  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const start = () => {
      // Safari no tiene requestIdleCallback
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(() => setParkOn(true), { timeout: 1500 });
      else timer = setTimeout(() => setParkOn(true), 200) as unknown as number;
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, []);
  const onParkReady = useCallback(() => setParkReady(true), []);

  const setMode = useCallback((m: Mode) => {
    sim.current.mode = m;
    setModeState(m);
  }, []);

  const placeAtTee = useCallback((i: number) => {
    const s = sim.current;
    const h = HOLES[i];
    s.hole = i;
    s.ball = { p: { ...h.tee }, v: { x: 0, y: 0 } };
    s.rest = { ...h.tee };
    s.moving = false;
    s.sinking = 0;
    s.splashing = 0;
    s.bumperHit = [];
    s.aiming = false;
    s.aimAngle = aimAt(i);
    setHole(i);
  }, []);

  // la ruta decide qué ve la cámara
  useEffect(() => {
    const s = sim.current;
    if (section >= 0) {
      s.read = section;
      setMode("read");
    } else if (isPage) {
      setMode("page");
    } else if (s.mode === "page") {
      setMode("play");
    } else if (s.mode === "read") {
      // al cerrar el panel de un hoyo embocado se sigue al siguiente
      if (s.sinking) placeAtTee((s.hole + 1) % HOLES.length);
      setSunk(null);
      setMode("play");
    }
  }, [section, isPage, setMode, placeAtTee]);

  // utm_* de la URL de llegada: se adjuntan a los leads aunque el visitante navegue
  useEffect(rememberUtm, []);

  const closePanel = useCallback(() => router.push("/"), [router]);

  const playHole = useCallback(
    (i: number) => {
      placeAtTee(i);
      setSunk(null);
      router.push("/");
    },
    [placeAtTee, router],
  );

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2200);
  }, []);

  // callbacks estables: Player registra sus eventos de entrada con ellos
  const onSection = useCallback((i: number) => router.push(SECTIONS[i].href), [router]);
  const onIntroDone = useCallback(() => {
    if (sim.current.mode === "intro") setMode("play");
  }, [setMode]);
  const onSunk = useCallback(
    (i: number) => {
      setSunk(i);
      router.push(SECTIONS[i].href);
    },
    [router],
  );
  const onWater = useCallback(() => flash("Al agua. La bola regresa a donde estaba."), [flash]);
  const onShot = useCallback(() => setShots((n) => n + 1), []);

  // Esc: primero cierra el menú; si no, cierra el panel y vuelve a la bola
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpen) setMenuOpen(false);
      else if (isPanelPath(window.location.pathname)) closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, closePanel]);

  return (
    <Ctx.Provider value={{ hole, sunk, playHole, closePanel }}>
      {parkOn && (
        <Park
          sim={sim}
          onSection={onSection}
          onIntroDone={onIntroDone}
          onSunk={onSunk}
          onWater={onWater}
          onShot={onShot}
          onReady={onParkReady}
        />
      )}
      {/* pantalla de carga ligera (solo HTML y CSS) mientras llega el 3D */}
      <div className={`park-loader${parkReady ? " is-done" : ""}`} aria-hidden="true">
        <img className="park-loader-logo" src={LOGO} alt="" width={240} height={54} />
        <span className="park-loader-bar" />
        <span className="park-loader-text">Abriendo el parque…</span>
      </div>

      <NavBar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      {mode === "play" && shots === 0 && !menuOpen && (
        <p className="hint">
          Arrastra hacia atrás y suelta para tirar.
          <span>Toca una bandera o un letrero para ir a esa parte del parque.</span>
        </p>
      )}
      {toast && (
        <p className="toast" role="status">
          {toast}
        </p>
      )}

      {children}

      <WhatsAppFab withPanel={panelOpen} hidden={menuOpen} />
    </Ctx.Provider>
  );
}
