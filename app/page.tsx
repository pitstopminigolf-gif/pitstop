"use client";

import dynamic from "next/dynamic";

// El parque es 100 % WebGL: se carga solo en el navegador.
const Park = dynamic(() => import("@/components/park/Park"), {
  ssr: false,
  loading: () => <div className="loading">Abriendo el parque…</div>,
});

export default function Home() {
  return <Park />;
}
