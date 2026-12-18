// Solo servidor: revisa si un archivo ya está en /public, para mostrar un marco provisional mientras no exista.
// Las páginas son estáticas: al agregar fotos o videos hay que volver a publicar (push a main).
import { existsSync } from "node:fs";
import { join } from "node:path";

export const assetExists = (src: string) => existsSync(join(process.cwd(), "public", src));
