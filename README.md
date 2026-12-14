# pitstop

Sitio de Pit Stop Mini Golf ([pitstopminigolf.com](https://pitstopminigolf.com)): un parque de minigolf en 3D donde la información está en letreros dentro del mundo.

Hecho con Next.js 16 (App Router) y React Three Fiber. Se publica en Vercel con cada push a `main`.

## Cómo funciona

Al abrir el sitio estás dentro de un parque de minigolf en 3D. La cámara baja desde el cielo, pasa por el taller de Pit Stop y se queda detrás de tu bola en el hoyo 1. No hay pantalla de inicio ni marcador: el parque es el sitio.

- **Tirar:** arrastra hacia atrás y suelta (mouse o dedo). Con teclado: flechas para apuntar y dar fuerza, Enter para tirar.
- **Secciones:** cada green tiene un letrero (número y nombre) y una página real: `/nosotros`, `/precios`, `/eventos`, `/galeria`, `/como-llegar`. Se llega con el header, tocando un letrero o una bandera, o embocando la bola. El letrero del hoyo donde está la bola lleva un globo "Clic y conoce más". La cámara vuela al letrero y el contenido sale en un modal grande que crece desde el letrero (en celular, a pantalla completa). Esc, "cerrar" o un clic fuera del modal regresa a `/` y a la bola. `/reservar` y `/aviso-de-privacidad` usan el mismo modal.
- El sitio no tiene audio.
- El parque vive en el layout raíz, así que no se reinicia al cambiar de página. El contenido de cada sección se renderiza en servidor, con su propio title y description.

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
| Páginas de cada sección | `app/(secciones)/*/page.tsx` |
| Barra de navegación | `components/site/NavBar.tsx` |
| Modal de sección (FLIP desde el letrero, foco, Esc) | `components/site/Modal.tsx` |
| Estado del juego y conexión ruta ↔ cámara | `components/site/SiteShell.tsx` |
| Forma de cada green (bardas, llantas, agua, arena, turbos) | `lib/holes.ts` |
| Ubicación de los greens, letreros y taller en el parque | `lib/world.ts` |
| Física de la bola | `lib/physics.ts` |
| Sistema de diseño (colores, tipografía, espacios, radios, sombras, movimiento) | `styles/tokens.css` |
| Colores, luz y fuentes del parque 3D (mismos valores que los tokens CSS) | `lib/brand-tokens.ts` |
| Logo oficial (no se edita) e ícono recortado de él con otro `viewBox` | `public/assets/brand/logo-header.svg`, `logo-icon.svg` |
| Favicon e ícono de Apple (generados del PNG de marca) | `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico` |
| Texturas (pasto, pianos, concreto, letreros) | `lib/textures.ts` |
| Escenario: cielo, luz, taller, árboles, conos | `components/park/Scene.tsx` |
| Cada green en 3D | `components/park/Green.tsx` |
| Letreros y el globo del hoyo activo | `components/park/Board.tsx` |
| Bola, mira, cámara y controles | `components/park/Player.tsx` |
| Lienzo 3D (greens, letreros, escenario) | `components/park/Park.tsx` |
| Puente interfaz ↔ parque (letrero en pantalla, cámara lista) | `lib/viewport.ts` |

## Leads (reservas y WhatsApp)

Todo contacto pasa por un registro antes de abrir WhatsApp:

- `/reservar`: formulario de solicitud (el botón "Reservar" del header lleva ahí). Acepta `?tipo=libre|cumpleanos|empresa|torneo|otro` para llegar con el tipo de visita ya elegido (los paquetes de Eventos lo usan).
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

- Colores, tipografía, medidas, radios, sombras y tiempos viven en `styles/tokens.css` (CSS, v2: interfaz compacta) y `lib/brand-tokens.ts` (3D). Son los únicos archivos con valores escritos a mano: si cambia un color, se cambia en los dos.
- Fuentes servidas desde el propio sitio con Fontsource: **Passion One** (títulos del modal, siempre en mayúsculas) y **Open Sauce Sans** (texto), en 400, 500 y 700.
- Todos los botones son píldoras. El CTA usa `--red-600` (crema encima, 4.59:1). Texto pequeño en rojo usa `--red-700`. Crema sobre verde solo en títulos Passion One de 24 px o más.
- El 3D usa tone mapping Neutral; la luz está calibrada para que el pasto al sol se vea `#799354` y las bardas rojo/crema de marca.
- Textos: voz de la marca (amigable, regia, competitiva y medio mamona) en títulos, intros y mensajes; botones, etiquetas del formulario y metadatos van claros. Todo el texto vive en `content/sections.ts`.
