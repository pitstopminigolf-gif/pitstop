import Panel from "@/components/site/Panel";

// Las secciones comparten el panel: al pasar de una a otra no se vuelve a montar.
export default function SectionsLayout({ children }: { children: React.ReactNode }) {
  return <Panel>{children}</Panel>;
}
