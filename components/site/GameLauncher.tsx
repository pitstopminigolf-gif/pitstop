"use client";

// Botón "Jugar ahora" y popup del juego. El 3D (three.js, R3F y drei) viaja en un chunk aparte que se pide
// al abrir, o un poco antes, al acercar el mouse o el dedo al botón.
// El hash #jugar manda: abrir lo agrega al historial, "atrás" cierra y llegar con /#jugar lo abre solo.

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { PARQUE, SECTIONS } from "@/content/sections";
import { lockScroll, scrollToTarget } from "@/lib/scroll";
import IconBolaPs from "@/components/brand/icons/IconBolaPs";
import { CloseIcon } from "./NavBar";

const HASH = "#jugar";
const loadGame = () => import("@/components/park/Game");
const Game = dynamic(loadGame, { ssr: false });
const prefetch = () => void loadGame().catch(() => {}); // sin red: se vuelve a intentar al abrir

/** Cambia el hash de la entrada actual del historial, sin agregar otra. */
const replaceHash = (hash: string) => history.replaceState(null, "", location.pathname + location.search + hash);

export default function GameLauncher() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const pushed = useRef(false); // se abrió con el botón: cerrar es regresar en el historial
  const goTo = useRef<string | null>(null); // sección a la que lleva el letrero que se tocó

  useEffect(() => {
    const sync = () => setOpen(location.hash === HASH);
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const launch = () => {
    pushed.current = true;
    // sin el ancla anterior: al regresar a una entrada con /#galeria, el navegador saltaría a la galería
    if (location.hash) replaceHash("");
    history.pushState(null, "", HASH);
    setOpen(true);
  };
  const close = useCallback(() => {
    setOpen(false);
    if (pushed.current) history.back();
    else replaceHash("");
  }, []);
  const onSection = useCallback((i: number) => {
    goTo.current = SECTIONS[i].id;
    replaceHash(`#${SECTIONS[i].id}`);
    setOpen(false);
  }, []);

  // al cerrar: el foco regresa al botón, o la página va a la sección del letrero
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const opener = button.current;
    const unlock = lockScroll();
    root.classList.add("game-open");
    return () => {
      root.classList.remove("game-open");
      unlock();
      const id = goTo.current;
      goTo.current = null;
      if (id) scrollToTarget(document.getElementById(id));
      else opener?.focus({ preventScroll: pushed.current });
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        className="btn btn-primary"
        aria-haspopup="dialog"
        onClick={launch}
        onPointerEnter={prefetch}
        onTouchStart={prefetch}
        onFocus={prefetch}
      >
        {PARQUE.play}
      </button>
      {open && createPortal(<GameDialog onClose={close} onSection={onSection} />, document.body)}
    </>
  );
}

function GameDialog({ onClose, onSection }: { onClose: () => void; onSection: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  // el foco entra al popup (no al botón de cerrar): así las flechas y Enter juegan de inmediato
  useEffect(() => box.current?.focus(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "Tab") {
        // foco atrapado: alterna entre el juego y el botón de cerrar
        e.preventDefault();
        (document.activeElement === closeButton.current ? box : closeButton).current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div ref={box} className="game-dialog" data-lenis-prevent role="dialog" aria-modal="true" aria-label={PARQUE.dialog} tabIndex={-1}>
      <Game onSection={onSection} onReady={onReady} />
      <div className={`park-loader${ready ? " is-done" : ""}`} role="status">
        <span className="park-loader-ball">
          <IconBolaPs width={72} />
        </span>
        <span className="park-loader-text">{PARQUE.loading}</span>
      </div>
      <button ref={closeButton} type="button" className="icon-btn game-close" onClick={onClose} aria-label={PARQUE.close}>
        <CloseIcon />
      </button>
    </div>
  );
}
