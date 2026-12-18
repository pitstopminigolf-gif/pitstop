// Imagen para compartir por defecto (1200 × 630). Si existe public/assets/og/og-default.jpg se usa esa (lib/metadata.ts).
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND, LOGO, LOGO_RATIO } from "@/content/sections";
import { PALETTE } from "@/lib/brand-tokens";

export const alt = "Pit Stop Mini Golf: minigolf en Santiago, N.L.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LOGO_W = 760;

export default async function OgImage() {
  const root = process.cwd();
  const [logo, font] = await Promise.all([
    readFile(join(root, "public", LOGO)),
    readFile(join(root, "node_modules/@fontsource/passion-one/files/passion-one-latin-400-normal.woff")),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 48,
          background: PALETTE.green500,
          fontFamily: "Passion One",
        }}
      >
        {/* el logo trae verde: va sobre una placa crema para que se lea completo */}
        <div style={{ display: "flex", padding: "48px 64px", borderRadius: 32, background: PALETTE.cream }}>
          <img
            src={`data:image/svg+xml;base64,${logo.toString("base64")}`}
            width={LOGO_W}
            height={Math.round(LOGO_W / LOGO_RATIO)}
            alt=""
          />
        </div>
        <div style={{ display: "flex", fontSize: 72, color: PALETTE.cream, textTransform: "uppercase" }}>
          Minigolf en {BRAND.cityShort}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Passion One", data: font, weight: 400, style: "normal" }] },
  );
}
