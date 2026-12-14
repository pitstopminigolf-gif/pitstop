// Todo el texto del sitio vive aquí. Cada sección es una ruta y un green del parque.
// Lo que está entre [corchetes] es información pendiente de confirmar con el cliente.

export type Fact = { label: string; value: string };

/** Logo oficial (lockup horizontal) y su ícono, recortado del mismo SVG con otro viewBox. No se redibujan. */
export const LOGO = "/assets/brand/logo-header.svg";
export const LOGO_ICON = "/assets/brand/logo-icon.svg";
/** Proporción ancho / alto del logo, según su viewBox (1590.88 × 355.64) */
export const LOGO_RATIO = 1590.88 / 355.64;

export const BRAND = {
  name: "Pit Stop",
  tagline: "Mini Golf",
  url: "https://pitstopminigolf.com",
  city: "[Ciudad]",
  whatsapp: "https://wa.me/520000000000", // [WhatsApp de reservas]
  instagram: "https://instagram.com/", // [Instagram]
  address: "[Calle, número, colonia, ciudad]",
  // URL "src" del iframe de Google Maps (Compartir → Insertar un mapa). Vacío = marco de espera.
  mapsEmbedUrl: "",
};

/** Abre Google Maps con la ruta hacia Pit Stop. */
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${BRAND.name} ${BRAND.tagline}, ${BRAND.address}`,
)}`;

export type SectionId = "nosotros" | "precios" | "eventos" | "galeria" | "como-llegar";

export type Section = {
  id: SectionId;
  href: `/${SectionId}`;
  hole: number; // número del green en el parque (1 a 5)
  name: string; // nombre corto: letrero del green y su globo
  navLabel: string; // texto en la barra de navegación
  title: string; // título del modal (claro, sin juegos de palabras)
  intro?: string; // una línea debajo del título
  metaTitle: string;
  metaDescription: string;
};

export const SECTIONS: Section[] = [
  {
    id: "nosotros",
    href: "/nosotros",
    hole: 1,
    name: "Nosotros",
    navLabel: "Nosotros",
    title: "Nosotros",
    intro: "Minigolf para jugar con amigos, pareja o familia.",
    metaTitle: "Nosotros: minigolf para todas las edades",
    metaDescription: `Pit Stop es un minigolf en ${BRAND.city} para jugar con amigos, pareja o familia: un campo con curvas, rampas y turbos. No necesitas saber jugar.`,
  },
  {
    id: "precios",
    href: "/precios",
    hole: 2,
    name: "Precios",
    navLabel: "Precios y promos",
    title: "Precios y promociones",
    intro: "Pagas por persona. El putter y la bola van incluidos.",
    metaTitle: "Precios y promociones",
    metaDescription: `Precios de Pit Stop Mini Golf en ${BRAND.city}: entrada general, niños, revancha y grupos. Putter y bola incluidos. Conoce las promos vigentes.`,
  },
  {
    id: "eventos",
    href: "/eventos",
    hole: 3,
    name: "Eventos",
    navLabel: "Eventos",
    title: "Eventos",
    intro: "Cumpleaños, salidas de empresa y torneos.",
    metaTitle: "Eventos: cumpleaños, empresas y torneos",
    metaDescription: `Celebra tu cumpleaños, una salida de equipo o un torneo en Pit Stop Mini Golf, ${BRAND.city}. Apartamos el campo y llevamos el marcador. Cotiza por WhatsApp.`,
  },
  {
    id: "galeria",
    href: "/galeria",
    hole: 4,
    name: "Galería",
    navLabel: "Galería",
    title: "Galería",
    intro: "[Texto corto sobre las fotos]",
    metaTitle: "Galería de fotos",
    metaDescription: `Fotos de Pit Stop Mini Golf en ${BRAND.city}: el campo, los hoyos, cumpleaños y torneos.`,
  },
  {
    id: "como-llegar",
    href: "/como-llegar",
    hole: 5,
    name: "Cómo llegar",
    navLabel: "Cómo llegar",
    title: "Cómo llegar",
    intro: "Ven sin reservar o aparta tu horario para no esperar en fin de semana.",
    metaTitle: "Cómo llegar, dirección y horarios",
    metaDescription: `Dirección, horarios y mapa de Pit Stop Mini Golf en ${BRAND.city}. Ven sin reservar o aparta tu horario por WhatsApp.`,
  },
];

export const sectionById = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;
export const sectionIndexOf = (path: string) => SECTIONS.findIndex((s) => s.href === path);

// ---------- páginas del panel que no son un green ----------

const AVISO_UPDATED = "[Fecha de última actualización]";

export type PageId = "reservar" | "aviso-de-privacidad";

export type Page = {
  id: PageId;
  href: `/${PageId}`;
  name: string;
  title: string; // título del modal
  intro?: string; // una línea debajo del título
  metaTitle: string;
  metaDescription: string;
};

export const PAGES: Page[] = [
  {
    id: "reservar",
    href: "/reservar",
    name: "Reservar",
    title: "Reserva ahora",
    intro: "Te confirmamos por WhatsApp.",
    metaTitle: "Reservar: aparta tu horario",
    metaDescription: `Reserva tu visita a Pit Stop Mini Golf en ${BRAND.city}: juego libre, cumpleaños, empresas o torneos. Elige fecha, hora y personas y te confirmamos por WhatsApp.`,
  },
  {
    id: "aviso-de-privacidad",
    href: "/aviso-de-privacidad",
    name: "Privacidad",
    title: "Aviso de privacidad",
    intro: `Última actualización: ${AVISO_UPDATED}`,
    metaTitle: "Aviso de privacidad",
    metaDescription: `Aviso de privacidad de Pit Stop Mini Golf: qué datos personales recabamos, para qué los usamos y cómo ejercer tus derechos ARCO.`,
  },
];

export const pageById = (id: PageId) => PAGES.find((p) => p.id === id)!;
export const pageOf = (path: string) => PAGES.find((p) => p.href === path);
/** Rutas que abren el modal sobre el parque (secciones y páginas extra). */
export const isModalPath = (path: string) => sectionIndexOf(path) >= 0 || !!pageOf(path);

// ---------- contenido de cada página ----------

export const NOSOTROS = {
  body: [
    "Pit Stop es un minigolf para jugar un rato con tus amigos, tu pareja o tu familia: llegas, tomas tu putter y recorres el campo.",
    "No necesitas saber jugar ni traer nada.",
  ],
  facts: [
    { label: "Hoyos", value: "[18]" },
    { label: "Duración aprox.", value: "[45–60 min]" },
    { label: "Edad", value: "Todas" },
  ] as Fact[],
  pista: {
    title: "Un campo con curvas, rampas y turbos.",
    body: [
      "Cada hoyo tiene su truco: curvas cerradas, rebotes en las bardas y franjas de turbo que aceleran la bola.",
    ],
    facts: [
      { label: "Hoyo más difícil", value: "[Nombre del hoyo]" },
      { label: "Récord del campo", value: "[Golpes]" },
    ] as Fact[],
  },
};

export const PRECIOS = {
  body: ["El precio incluye el recorrido completo."],
  prices: [
    { label: "General", value: "[$000]" },
    { label: "Niños", value: "[$000]" },
    { label: "Revancha (segundo recorrido)", value: "[$000]" },
    { label: "Grupo de 6+", value: "[$000 c/u]" },
  ] as Fact[],
  promos: [
    { name: "[Nombre de la promo]", detail: "[Qué incluye, días y condiciones]" },
    { name: "[Nombre de la promo]", detail: "[Qué incluye, días y condiciones]" },
  ],
};

export const EVENTOS = {
  body: [
    "Apartamos el campo para tu cumpleaños, una salida con tu equipo de trabajo o un torneo entre amigos.",
    "Nosotros llevamos el marcador y la premiación; tú solo llegas con tu gente.",
  ],
  kinds: [
    { name: "Cumpleaños", detail: "[Qué incluye el paquete de cumpleaños]" },
    { name: "Empresas", detail: "[Qué incluye el paquete para equipos de trabajo]" },
    { name: "Torneos", detail: "[Formato, premiación y número de jugadores]" },
  ],
  facts: [
    { label: "Capacidad", value: "[00 personas]" },
    { label: "Paquetes desde", value: "[$0,000]" },
  ] as Fact[],
};

export const GALERIA = {
  // src: ruta en /public (p. ej. "/galeria/hoyo-1.jpg"). Sin src se muestra un marco vacío.
  photos: [
    { src: "", alt: "[Foto 1: el campo completo]" },
    { src: "", alt: "[Foto 2: un hoyo]" },
    { src: "", alt: "[Foto 3: un hoyo]" },
    { src: "", alt: "[Foto 4: cumpleaños]" },
    { src: "", alt: "[Foto 5: torneo]" },
    { src: "", alt: "[Foto 6: la entrada]" },
  ],
};

export const COMO_LLEGAR = {
  reference: "Junto a la pista de go-karts, Santiago, N.L.",
  hours: [
    { label: "Lunes a jueves", value: "[00:00 – 00:00]" },
    { label: "Viernes a domingo", value: "[00:00 – 00:00]" },
  ] as Fact[],
};

// ---------- reservas ----------

export const RESERVAR = {
  visitTypes: ["Juego libre", "Cumpleaños", "Empresa / equipo", "Torneo", "Otro"],
  // /reservar?tipo=… llega con el tipo de visita ya elegido
  visitTypeBySlug: {
    libre: "Juego libre",
    cumpleanos: "Cumpleaños",
    empresa: "Empresa / equipo",
    torneo: "Torneo",
    otro: "Otro",
  } as Record<string, string>,
  // [Horarios de ejemplo: ajustar a los horarios reales de reserva]
  times: ["12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"],
  minPeople: 1,
  maxPeople: 60,
};

// ---------- aviso de privacidad ----------
// Estructura estándar de aviso integral (LFPDPPP). Debe revisarlo un abogado antes de publicarse.

export const AVISO = {
  company: "[Razón social]",
  address: "[Domicilio completo: calle, número, colonia, código postal, municipio, estado]",
  email: "[correo@pitstopminigolf.com]",
  updated: AVISO_UPDATED,
};
