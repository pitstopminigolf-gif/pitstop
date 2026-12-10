import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pitstop Minigolf",
  description: "Haz una parada y juega. Un sitio que se recorre como un campo de minigolf.",
};

export const viewport: Viewport = {
  themeColor: "#262A33",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
