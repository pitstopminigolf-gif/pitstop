"use client";

import { useEffect, useState } from "react";

/** Video del hero. Se monta después de hidratar (no compite con la primera pintura) y nunca con movimiento reducido. */
export default function HeroVideo({ desktop, mobile, poster }: { desktop?: string; mobile?: string; poster?: string }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const small = window.matchMedia("(max-width: 759.98px)").matches;
    setSrc(small ? (mobile ?? desktop) : (desktop ?? mobile));
  }, [desktop, mobile]);
  if (!src) return null;
  return <video src={src} poster={poster} autoPlay muted loop playsInline preload="metadata" tabIndex={-1} />;
}
