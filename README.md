# pitstop

Sitio de Pit Stop Mini Golf ([pitstopminigolf.com](https://pitstopminigolf.com)): sitio informativo con precios, horarios, eventos y reservas, más un minigolf 3D para jugar en línea.

Hecho con Next.js 16 (App Router) y React Three Fiber. Se publica en Vercel con cada push a `main`.

## Cómo funciona

- **Landing (`/`)**: toda la información en una página, con una sección por ancla: `#precios`, `#eventos`, `#nosotros`, `#galeria`, `#juega`, `#reservar` y `#como-llegar`.
- **Juego**: el botón "Jugar ahora" lo abre en un popup a pantalla completa (`/#jugar`). three.js se descarga solo al abrirlo. Arrastra hacia atrás y suelta para tirar (con teclado: flechas y Enter). Los letreros, las banderas y el globo cierran el juego y llevan a su sección; al embocar se pasa al siguiente hoyo. Se cierra con el botón, con Esc o con "atrás".
- **Aviso (`/aviso-de-privacidad`)**: única página aparte. Lleva `noindex` hasta tener los datos legales (`lib/metadata.ts`).
- **URLs de antes** (`/precios`, `/eventos`, `/reservar`, `/juega`…): redirigen con 301 a su ancla (`next.config.mjs`).
- **Fotos y video**: se suben a `public/assets/images` y `public/assets/video` con los nombres que dice el README de cada carpeta. Mientras falten, se ve un marco provisional. Hay que publicar de nuevo después de subirlos.
- El sitio no tiene audio.

## Correr en local

Requiere Node 20.9 o más nuevo.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # producción
```

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Textos, precios, horarios, WhatsApp, dirección, mapa, fotos, títulos SEO | `content/sections.ts` (lo que está entre `[corchetes]` falta confirmarlo) |
| Landing | `app/page.tsx`, `components/site/Hero.tsx` |
| Aviso de privacidad | `app/aviso-de-privacidad/page.tsx` |
| Piezas de las páginas (secciones, tarjetas, galería) | `components/site/blocks.tsx`, `Photo.tsx` |
| Estilos de las páginas y del footer | `styles/pages.css` |
| Títulos, descripciones y tarjetas para compartir | `lib/metadata.ts`, `app/opengraph-image.tsx` |
| Scroll suave (Lenis) | `components/site/SmoothScroll.tsx`, `lib/scroll.ts` |
| Header y footer | `components/site/NavBar.tsx`, `Footer.tsx` |
| Popup del juego (abrir, cerrar, carga del 3D) | `components/site/GameLauncher.tsx` |
| Estado del juego | `components/park/Game.tsx` |
| Forma de cada green (bardas, llantas, agua, arena, turbos) | `lib/holes.ts` |
| Ubicación de los greens, letreros y taller en el parque | `lib/world.ts` |
| Física de la bola | `lib/physics.ts` |
| Sistema de diseño (colores, tipografía, espacios, radios, sombras, movimiento) | `styles/tokens.css` |
| Colores, luz y fuentes del parque 3D (mismos valores que los tokens CSS) | `lib/brand-tokens.ts` |
| Logo oficial (no se edita) e ícono recortado de él con otro `viewBox` | `public/assets/brand/logo-header.svg`, `logo-icon.svg` |
| Íconos de marca: quietos (SVG) y animados (componentes) | `public/assets/brand/icons/`, `components/brand/` |
| Favicon e ícono de Apple (generados del PNG de marca) | `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico` |
| Texturas (pasto, pianos, concreto, letreros) | `lib/textures.ts` |
| Escenario: cielo, luz, taller, árboles, conos | `components/park/Scene.tsx` |
| Cada green en 3D | `components/park/Green.tsx` |
| Letreros y el globo del hoyo activo | `components/park/Board.tsx` |
| Bola, mira, cámara y controles | `components/park/Player.tsx` |
| Lienzo 3D (greens, letreros, escenario) | `components/park/Park.tsx` |

## Leads (reservas y WhatsApp)

Todo contacto pasa por un registro antes de abrir WhatsApp:

- `/#reservar`: formulario de solicitud (el botón "Reserva ahora" del header lleva ahí). Acepta `/?tipo=libre|cumpleanos|empresa|torneo|otro#reservar` para llegar con el tipo de visita ya elegido (los paquetes de Eventos lo usan).
- Botón flotante "Escríbenos": mini formulario con nombre y teléfono.

Los dos hacen `POST /api/leads`, que valida en servidor y llama a `saveLead()` en `lib/leads.ts`. Hoy `saveLead()` solo escribe el lead en los logs de Vercel (busca `[lead]`); ahí van los TODO de base de datos y correo con Resend. Después del POST se abre WhatsApp con el mensaje prellenado, aunque la API falle. Al registrarse con éxito se hace `dataLayer.push({ event: "generate_lead", lead_type })` para GA4 / Meta Pixel.

| Qué | Archivo |
| --- | --- |
| Guardar y notificar un lead | `lib/leads.ts` |
| Validación (compartida navegador/servidor) y texto de WhatsApp | `lib/lead-schema.ts` |
| Envío desde el navegador, apertura de WhatsApp, utm_* | `lib/lead-client.ts` |
| Formularios y botón flotante | `components/site/forms.tsx` |
| Tipos de visita, horarios de reserva, datos del aviso de privacidad | `content/sections.ts` |

## Sistema de diseño

- Colores, tipografía, medidas, radios, sombras y tiempos viven en `styles/tokens.css` (CSS, v2: interfaz compacta) y `lib/brand-tokens.ts` (3D). Si cambia un color, se cambia en los dos. Las medidas propias de las páginas están al inicio de `styles/pages.css`.
- Fuentes servidas desde el propio sitio con Fontsource: **Passion One** (títulos, siempre en mayúsculas) y **Open Sauce Sans** (texto), en 400, 500 y 700.
- Todos los botones son píldoras. El CTA usa `--red-600` (crema encima, 4.59:1). Texto pequeño en rojo usa `--red-700`. Crema sobre verde solo en títulos Passion One de 24 px o más.
- El 3D usa tone mapping Neutral; la luz está calibrada para que el pasto al sol se vea `#799354` y las bardas rojo/crema de marca.
- Textos: voz de la marca (amigable, regia, competitiva y medio mamona) en títulos, intros y mensajes; botones, etiquetas del formulario y metadatos van claros. Todo el texto vive en `content/sections.ts`.
