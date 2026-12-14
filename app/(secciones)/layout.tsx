import Modal from "@/components/site/Modal";

// Las secciones comparten el modal: al pasar de una a otra no se vuelve a montar.
export default function SectionsLayout({ children }: { children: React.ReactNode }) {
  return <Modal>{children}</Modal>;
}
