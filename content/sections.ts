// Todo el texto del sitio vive aquí. Cada sección es una ruta y un green del parque.
// Voz de la marca (amigable, regia, competitiva y medio mamona) en títulos, intros y mensajes;
// botones, etiquetas y metadatos van claros.
// Lo que está entre [corchetes] es información pendiente de confirmar con el cliente.

export type Fact = { label: string; value: string; note?: string };

/** Logo oficial (lockup horizontal) y su ícono, recortado del mismo SVG con otro viewBox. No se redibujan. */
export const LOGO = "/assets/brand/logo-header.svg";
export const LOGO_ICON = "/assets/brand/logo-icon.svg";
/** Proporción ancho / alto del logo, según su viewBox (1590.88 × 355.64) */
export const LOGO_RATIO = 1590.88 / 355.64;

export const BRAND = {
  name: "Pit Stop",
  tagline: "Mini Golf",
  url: "https://pitstopminigolf.com",
  city: "Santiago, Nuevo León",
  cityShort: "Santiago, N.L.",
  whatsapp: "https://wa.me/520000000000", // [WhatsApp de reservas]
  instagram: "https://instagram.com/", // [Instagram]
  address: "[Calle, número, colonia]",
  // URL "src" del iframe de Google Maps (Compartir → Insertar un mapa). Vacío = marco de espera.
  mapsEmbedUrl: "",
};

/** Abre Google Maps con la ruta hacia Pit Stop. */
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${BRAND.name} ${BRAND.tagline}, ${BRAND.address}, ${BRAND.city}`,
)}`;

/** Encabezado del modal y metadatos de una ruta. */
type Copy = {
  eyebrow: string; // nombre de la sección, arriba del título
  title: string; // título del modal (Passion One, mayúsculas)
  intro: string; // una o dos líneas debajo del título
  metaTitle: string; // <title> completo
  metaDescription: string; // 140 a 160 caracteres, tono claro
};

export type SectionId = "nosotros" | "precios" | "eventos" | "galeria" | "como-llegar";

export type Section = Copy & {
  id: SectionId;
  href: `/${SectionId}`;
  hole: number; // número del green en el parque (1 a 5)
  name: string; // nombre corto: letrero del green
  navLabel: string; // texto en la barra de navegación
};

export const SECTIONS: Section[] = [
  {
    id: "nosotros",
    href: "/nosotros",
    hole: 1,
    name: "Nosotros",
    navLabel: "Nosotros",
    eyebrow: "Nosotros",
    title: "Te contamos qué onda",
    intro: "Un minigolf en Santiago, N.L., pegadito a la pista de go-karts. Aquí la carrera hace pit stop y empieza el juego.",
    metaTitle: "Nosotros | Pit Stop Mini Golf, Santiago N.L.",
    metaDescription:
      "Conoce Pit Stop Mini Golf, el minigolf junto a la pista de go-karts en Santiago, Nuevo León. Un plan para jugar con amigos, pareja o familia, sin saber jugar.",
  },
  {
    id: "precios",
    href: "/precios",
    hole: 2,
    name: "Precios",
    navLabel: "Precios y promos",
    eyebrow: "Precios y promos",
    title: "Lo que cuesta ganarle a tus compas",
    intro: "Precio por persona, con putter y bola incluidos. El orgullo que pierdas ya corre por tu cuenta.",
    metaTitle: "Precios y promociones | Pit Stop Mini Golf",
    metaDescription:
      "Precios de Pit Stop Mini Golf en Santiago, Nuevo León: entrada general, niños, revancha y grupos. Putter y bola incluidos. Consulta las promos de la semana.",
  },
  {
    id: "eventos",
    href: "/eventos",
    hole: 3,
    name: "Eventos",
    navLabel: "Eventos",
    eyebrow: "Eventos",
    title: "Tú traes a la raza, nosotros la pista",
    intro: "Cumpleaños, salidas de la chamba o torneos entre compas. Nosotros llevamos el marcador y la premiación.",
    metaTitle: "Cumpleaños, empresas y torneos | Pit Stop Mini Golf",
    metaDescription:
      "Celebra cumpleaños, salidas de empresa y torneos en Pit Stop Mini Golf, Santiago, Nuevo León. Llevamos el marcador y la premiación. Cotiza tu evento en línea.",
  },
  {
    id: "galeria",
    href: "/galeria",
    hole: 4,
    name: "Galería",
    navLabel: "Galería",
    eyebrow: "Galería",
    title: "Así se pone",
    intro: "Fotos de la pista, de la raza y de una que otra cara de “no puede ser”.",
    metaTitle: "Galería | Pit Stop Mini Golf",
    metaDescription:
      "Fotos de Pit Stop Mini Golf en Santiago, Nuevo León: la pista, los hoyos, cumpleaños, torneos y visitas de amigos y familias junto a la pista de go-karts.",
  },
  {
    id: "como-llegar",
    href: "/como-llegar",
    hole: 5,
    name: "Cómo llegar",
    navLabel: "Cómo llegar",
    eyebrow: "Cómo llegar",
    title: "Aquí nos vemos",
    intro: "En Santiago, N.L., a un lado de la pista de go-karts. Si oyes motores y ves cascos, ya llegaste.",
    metaTitle: "Cómo llegar | Pit Stop Mini Golf en Santiago, N.L.",
    metaDescription:
      "Dirección, horarios y mapa de Pit Stop Mini Golf en Santiago, Nuevo León, a un lado de la pista de go-karts. Abre la ruta en Google Maps o reserva tu horario.",
  },
];

export const sectionById = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;
export const sectionIndexOf = (path: string) => SECTIONS.findIndex((s) => s.href === path);

// ---------- páginas del modal que no son un green ----------

export type PageId = "reservar" | "aviso-de-privacidad";

export type Page = Copy & {
  id: PageId;
  href: `/${PageId}`;
};

export const PAGES: Page[] = [
  {
    id: "reservar",
    href: "/reservar",
    eyebrow: "Reservar",
    title: "Reserva ahora",
    intro: "Déjanos tus datos y te confirmamos por WhatsApp. Rapidito, como cambio de llantas en pits.",
    metaTitle: "Reserva ahora | Pit Stop Mini Golf",
    metaDescription:
      "Reserva en Pit Stop Mini Golf, Santiago, Nuevo León: juego libre, cumpleaños, empresas o torneos. Elige fecha, hora y personas y te confirmamos por WhatsApp.",
  },
  {
    id: "aviso-de-privacidad",
    href: "/aviso-de-privacidad",
    eyebrow: "Legal",
    title: "Aviso de privacidad",
    intro: "Cómo cuidamos tus datos.",
    metaTitle: "Aviso de privacidad | Pit Stop Mini Golf",
    metaDescription:
      "Aviso de privacidad de Pit Stop Mini Golf: qué datos personales recabamos, para qué los usamos, con quién los compartimos y cómo ejercer tus derechos ARCO.",
  },
];

export const pageById = (id: PageId) => PAGES.find((p) => p.id === id)!;
export const pageOf = (path: string) => PAGES.find((p) => p.href === path);
/** Rutas que abren el modal sobre el parque (secciones y páginas extra). */
export const isModalPath = (path: string) => sectionIndexOf(path) >= 0 || !!pageOf(path);

// ---------- inicio ----------

export const HOME = {
  metaDescription:
    "Minigolf junto a la pista de go-karts en Santiago, N.L. Juega con tus amigos, tu pareja o tu familia, y reserva por WhatsApp.",
};

// ---------- contenido de cada página ----------

export const NOSOTROS = {
  body: [
    "Llegas, agarras tu putter y te avientas [18] hoyos con tu raza: amigos, pareja, familia o el compa que se cree profesional. No necesitas saber jugar. Si ya metiste una bola en este sitio, ya vas adelantado.",
  ],
  pista: {
    title: "Curvas, rebotes y turbos",
    body: [
      "Cada hoyo tiene su chiste. Unos salen fácil, otros te van a hacer dudar de tu pulso. Y hay uno que nadie saca al primer tiro (¿a poco tú sí?).",
    ],
  },
  facts: [
    { label: "Hoyos", value: "[18]" },
    { label: "Duración", value: "[45–60 min]" },
    { label: "Edad", value: "Para todos" },
  ] as Fact[],
};

export const PRECIOS = {
  prices: [
    { label: "General", value: "[$000]" },
    { label: "Niños", value: "[$000]" },
    { label: "Revancha", value: "[$000]", note: "Para los que no aceptan perder" },
    { label: "Grupos de 6 o más", value: "[$000 por persona]" },
  ] as Fact[],
  promosTitle: "Promos de la semana",
  promos: [{ name: "[Promo]", detail: "[Detalle de la promoción]" }],
};

export const EVENTOS = {
  kinds: [
    {
      name: "Cumpleaños",
      detail: "Para el festejado que no piensa perder ni en su día.",
      cta: "Cotizar cumpleaños",
      href: "/reservar?tipo=cumpleanos",
    },
    {
      name: "Empresas",
      detail: "Team building del bueno: nadie va a extrañar la junta.",
      cta: "Cotizar para mi empresa",
      href: "/reservar?tipo=empresa",
    },
    {
      name: "Torneos",
      detail: "Marcador oficial y bandera a cuadros para el que se lleve el primer lugar.",
      cta: "Armar un torneo",
      href: "/reservar?tipo=torneo",
    },
  ],
  facts: [
    { label: "Capacidad", value: "[00 personas]" },
    { label: "Paquetes desde", value: "[$0,000]" },
  ] as Fact[],
  cta: "Cotizar evento",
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
  facts: [
    { label: "Dirección", value: BRAND.address },
    { label: "Lunes a jueves", value: "[00:00 – 00:00]" },
    { label: "Viernes a domingo", value: "[00:00 – 00:00]" },
  ] as Fact[],
  mapsButton: "Abrir en Google Maps",
};

// ---------- reservas ----------

export const RESERVAR = {
  // value (también para /reservar?tipo=…) → texto que se muestra y que llega en el lead
  visitTypes: [
    { value: "libre", label: "Juego libre" },
    { value: "cumpleanos", label: "Cumpleaños" },
    { value: "empresa", label: "Empresa" },
    { value: "torneo", label: "Torneo" },
    { value: "otro", label: "Otro" },
  ],
  // [Horarios de ejemplo: ajustar a los horarios reales de reserva]
  times: ["12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"],
  minPeople: 1,
  maxPeople: 60,
  submit: "Enviar solicitud",
  sending: "Enviando…",
  success: "¡Listo! Ya te abrimos WhatsApp para confirmar tu reserva.",
  back: "Volver al parque",
  generalError: "Algo falló de nuestro lado. Inténtalo otra vez.",
};

/** Mensajes de error por campo: los mismos en el navegador y en el servidor. */
export const ERRORS = {
  nombre: "Escribe tu nombre",
  telefono: "Revisa tu número: deben ser 10 dígitos",
  correo: "Revisa tu correo (o déjalo vacío)",
  visita: "Elige el tipo de visita",
  fecha: "Elige una fecha de hoy en adelante",
  hora: "Elige un horario",
  personas: "¿Cuántos van a jugar?",
  privacidad: "Necesitamos que aceptes el aviso de privacidad",
};

/** Botón flotante "Escríbenos" y su mini formulario. */
export const ESCRIBENOS = {
  button: "Escríbenos",
  title: "¿Qué onda? Escríbenos",
  intro: "Déjanos tu nombre y tu número y seguimos la plática por WhatsApp.",
  submit: "Abrir WhatsApp",
  success: "¡Listo! Te abrimos WhatsApp.",
};

// ---------- parque 3D ----------

export const PARQUE = {
  hint: "Jala la bola hacia atrás y suelta.",
  hint2: "Toca un letrero para conocer más del lugar.",
  water: "¡Al agua! Esa sí cuenta. Tira otra vez.",
  sunk: "¡Adentro! Eso estuvo machín.",
  loading: "Calentando motores…",
  bubble: "Clic y conoce más",
  bubbleTouch: "Toca y conoce más",
};

// ---------- aviso de privacidad ----------
// Estructura estándar de aviso integral (LFPDPPP). Debe revisarlo un abogado antes de publicarse.

export const AVISO = {
  company: "[Razón social]",
  address: "[Domicilio completo: calle, número, colonia, código postal, municipio, estado]",
  email: "[correo@pitstopminigolf.com]",
  updated: "[Fecha de última actualización]",
};
