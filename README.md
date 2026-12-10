# pitstop

Sitio de Pitstop Minigolf ([pitstopminigolf.com](https://pitstopminigolf.com)): un parque de minigolf en 3D donde la información está en letreros dentro del mundo.

Hecho con Next.js 16 (App Router) y React Three Fiber. Se publica en Vercel con cada push a `main`.

## Cómo funciona

Al abrir el sitio estás dentro de un parque de minigolf en 3D. La cámara baja desde el cielo, pasa por el taller de Pitstop y se queda detrás de tu bola en el hoyo 1. No hay pantalla de inicio ni marcador: el parque es el sitio.

- **Tirar:** arrastra hacia atrás y suelta (mouse o dedo). Con teclado: flechas para apuntar y dar fuerza, Enter para tirar.
- **Secciones:** cada green tiene un letrero y una página real: `/nosotros`, `/precios`, `/eventos`, `/galeria`, `/como-llegar`. Se llega con la barra de arriba, tocando un letrero o una bandera, o embocando la bola. La cámara vuela al letrero y el contenido sale en un panel a la derecha (en celular, una hoja abajo). Esc o "cerrar" regresa a `/` y a la bola.
- El parque vive en el layout raíz, así que no se reinicia al cambiar de página. El contenido de cada sección se renderiza en servidor, con su propio title y description.

## Correr en local

Requiere Node 20 o más nuevo.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # producción
```

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Textos, precios, horarios, WhatsApp, dirección, mapa, fotos, títulos SEO | `content/sections.ts` (lo que está entre `[corchetes]` falta confirmarlo) |
| Páginas de cada sección | `app/(secciones)/*/page.tsx` |
| Barra de navegación | `components/site/NavBar.tsx` |
| Panel / hoja de sección | `components/site/Panel.tsx` |
| Estado del juego y conexión ruta ↔ cámara | `components/site/SiteShell.tsx` |
| Forma de cada green (bardas, llantas, agua, arena, turbos) | `lib/holes.ts` |
| Ubicación de los greens, letreros y taller en el parque | `lib/world.ts` |
| Física de la bola | `lib/physics.ts` |
| Sonidos (sintetizados, sin archivos) | `lib/sound.ts` |
| Texturas (pasto, pianos, concreto, letreros) | `lib/textures.ts` |
| Escenario: cielo, luz, taller, árboles, conos | `components/park/Scene.tsx` |
| Cada green en 3D | `components/park/Green.tsx` |
| Letreros | `components/park/Board.tsx` |
| Bola, mira, cámara y controles | `components/park/Player.tsx` |
| Lienzo 3D (greens, letreros, escenario) | `components/park/Park.tsx` |
| Medidas de barra y panel (deben coincidir con el CSS) | `lib/viewport.ts` |

## Vista previa estática

```bash
STATIC_EXPORT=1 npm run build   # genera out/ (no se sube al repo)
```
