import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PALETTE } from "@/lib/brand-tokens";

// Ícono provisional (una "P" en Passion One) hasta que llegue el logo. Se genera en el build.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  const font = await readFile(join(process.cwd(), "node_modules/@fontsource/passion-one/files/passion-one-latin-400-normal.woff"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 12,
          background: PALETTE.red500,
          color: PALETTE.cream,
          fontFamily: "Passion One",
          fontSize: 52,
          paddingTop: 4,
        }}
      >
        P
      </div>
    ),
    { ...size, fonts: [{ name: "Passion One", data: font, weight: 400, style: "normal" }] },
  );
}
