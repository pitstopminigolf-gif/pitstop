// Todo el texto del sitio vive aquí. Cada sección de la landing es un ancla (/#precios) y un green del juego.
// Voz de la marca (amigable, regia, competitiva y medio mamona) en títulos, intros y mensajes;
// botones, etiquetas y metadatos van claros.
// Lo que está entre [corchetes] es información pendiente de confirmar con el cliente.

export type Fact = { label: string; value: string; note?: string };

/** Logo oficial (lockup horizontal) y su ícono, recortado del mismo SVG con otro viewBox. No se redibujan. */
export const LOGO = "/assets/brand/logo-header.svg";
export const LOGO_ICON = "/assets/brand/logo-icon.svg";
/** Íconos de marca quietos. Los que se animan van como componentes en components/brand/icons. */
export const ICON_PUTTER = "/assets/brand/icons/icon-putter.svg";
export const ICON_BANDERA_PS = "/assets/brand/icons/icon-bandera-ps.svg";
/** Proporción ancho / alto del logo, según su viewBox (1590.88 × 355.64) */
export const LOGO_RATIO = 1590.88 / 355.64;

export const BRAND = {
  name: "Pit Stop",
  tagline: "Mini Golf",
  url: "https://pitstopminigolf.com",
  city: "Santiago, Nuevo León",
  cityShort: "Santiago, N.L.",
  whatsapp: "https://wa.me/520000000000", // [WhatsApp de reservas]
  address: "[Calle, número, colonia]",
  // URL "src" del iframe de Google Maps (Compartir → Insertar un mapa). Vacío = marco de espera.
  mapsEmbedUrl: "",
};

/** Redes sociales del footer. */
export const SOCIAL = [
  { label: "[Instagram]", href: "#" }, // TODO: enlace real de Instagram
  { label: "[Facebook]", href: "#" }, // TODO: enlace real de Facebook
];

/** Abre Google Maps con la ruta hacia Pit Stop. */
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${BRAND.name} ${BRAND.tagline}, ${BRAND.address}, ${BRAND.city}`,
)}`;

/** Encabezado de una sección. */
type Copy = {
  eyebrow: string; // nombre de la sección, arriba del título
  title: string; // título de la sección (Passion One, mayúsculas)
  intro: string; // una o dos líneas debajo del título
};

export type SectionId = "nosotros" | "precios" | "eventos" | "galeria" | "como-llegar";

export type Section = Copy & {
  id: SectionId;
  href: `/#${SectionId}`;
  hole: number; // número del green en el parque (1 a 5)
  name: string; // nombre corto: letrero del green
};

export const SECTIONS: Section[] = [
  {
    id: "nosotros",
    href: "/#nosotros",
    hole: 1,
    name: "Nosotros",
    eyebrow: "Nosotros",
    title: "Te contamos qué onda",
    intro: "Un minigolf en Santiago, N.L., pegadito a la pista de go-karts. Aquí la carrera hace pit stop y empieza el juego.",
  },
  {
    id: "precios",
    href: "/#precios",
    hole: 2,
    name: "Precios",
    eyebrow: "Precios y promos",
    title: "Lo que cuesta ganarle a tus compas",
    intro: "Precio por persona, con putter y bola incluidos. El orgullo que pierdas ya corre por tu cuenta.",
  },
  {
    id: "eventos",
    href: "/#eventos",
    hole: 3,
    name: "Eventos",
    eyebrow: "Eventos",
    title: "Tú traes a la raza, nosotros la pista",
    intro: "Cumpleaños, salidas de la chamba o torneos entre compas. Nosotros llevamos el marcador y la premiación.",
  },
  {
    id: "galeria",
    href: "/#galeria",
    hole: 4,
    name: "Galería",
    eyebrow: "Galería",
    title: "Así se pone",
    intro: "Fotos de la pista, de la raza y de una que otra cara de “no puede ser”.",
  },
  {
    id: "como-llegar",
    href: "/#como-llegar",
    hole: 5,
    name: "Cómo llegar",
    eyebrow: "Cómo llegar",
    title: "Aquí nos vemos",
    intro: "En Santiago, N.L., a un lado de la pista de go-karts. Si oyes motores y ves cascos, ya llegaste.",
  },
];

export const sectionById = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;

// ---------- secciones que no son un green ----------

/** Encabezado del formulario (#reservar). */
export const RESERVAR_HEAD: Copy = {
  eyebrow: "Reservar",
  title: "Reserva ahora",
  intro: "Déjanos tus datos y te confirmamos por WhatsApp. Rapidito, como cambio de llantas en pits.",
};

/** Banner del juego (#juega). */
export const JUEGA_HEAD: Copy = {
  eyebrow: "Juega en línea",
  title: "¿Te crees muy bueno?",
  intro: "Échate unos hoyos en nuestra versión online, desde tu celular o tu compu.",
};

// ---------- navegación ----------

export const RESERVE_LINK = { href: "/#reservar", label: "Reserva ahora" };

/** Links del header, del menú de celular y del footer, en el orden de la landing. */
export const NAV = (["precios", "eventos", "nosotros", "galeria", "como-llegar"] as const).map((id) => {
  const { href, name } = sectionById(id);
  return { id, href, label: name };
});

// ---------- inicio ----------

export const HOME = {
  metaDescription:
    "Minigolf junto a la pista de go-karts en Santiago, N.L. Juega con tus amigos, tu pareja o tu familia, y reserva por WhatsApp.",
  hero: {
    eyebrow: "Santiago, N.L. · Junto a la pista de go-karts",
    title: "Take a Pit Stop",
    text: "Minigolf de 18 hoyos para jugar con tu raza. Curvas, rebotes y una que otra cara de “no puede ser”.",
    ctaEvents: "Cotiza tu evento",
  },
  info: {
    today: "Horario de hoy",
    from: "Desde",
    fromValue: "[$000]",
    fromUnit: "por persona",
    where: "Dónde",
    whereValue: "Santiago, N.L., junto a los go-karts",
  },
};

export const FOOTER = {
  whatsapp: "Escríbenos por WhatsApp",
  copyright: "© 2026 Pit Stop Mini Golf",
};

// ---------- horarios ----------

/** days: 0 = domingo … 6 = sábado. La franja del home muestra el renglón del día de hoy. */
export const HORARIOS: { label: string; days: number[]; value: string }[] = [
  { label: "Lunes a jueves", days: [1, 2, 3, 4], value: "[00:00 – 00:00]" },
  { label: "Viernes a domingo", days: [5, 6, 0], value: "[00:00 – 00:00]" },
];

// ---------- contenido de cada sección ----------

export const NOSOTROS = {
  image: { src: "/assets/images/nosotros.jpg", alt: "Amigos jugando minigolf en Pit Stop, junto a la pista de go-karts" },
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
    { label: "Grupos de 6 o más", value: "[$000]", note: "Por persona" },
  ] as Fact[],
  promosTitle: "Promos de la semana",
  promos: [{ name: "[Promo de la semana]", detail: "[Detalle de la promoción]" }],
};

export const EVENTOS = {
  kinds: [
    {
      name: "Cumpleaños",
      image: { src: "/assets/images/eventos-cumpleanos.jpg", alt: "Festejo de cumpleaños en la pista de minigolf" },
      detail: "Para el festejado que no piensa perder ni en su día.",
      cta: "Cotizar cumpleaños",
      href: "/?tipo=cumpleanos#reservar",
    },
    {
      name: "Empresas",
      image: { src: "/assets/images/eventos-empresas.jpg", alt: "Equipo de trabajo jugando minigolf en una salida de empresa" },
      detail: "Team building del bueno: nadie va a extrañar la junta.",
      cta: "Cotizar para mi empresa",
      href: "/?tipo=empresa#reservar",
    },
    {
      name: "Torneos",
      image: { src: "/assets/images/eventos-torneos.jpg", alt: "Jugadores en un torneo de minigolf con bandera a cuadros" },
      detail: "Marcador oficial y bandera a cuadros para el que se lleve el primer lugar.",
      cta: "Armar un torneo",
      href: "/?tipo=torneo#reservar",
    },
  ],
  facts: [
    { label: "Capacidad", value: "[00 personas]" },
    { label: "Paquetes desde", value: "[$0,000]" },
  ] as Fact[],
  cta: "Cotizar evento",
};

export const GALERIA = {
  // Mientras no exista el archivo en /public se ve un marco provisional.
  // TODO: ajustar los textos alternativos a las fotos reales.
  photos: [
    { src: "/assets/images/galeria-01.jpg", alt: "El campo completo de Pit Stop Mini Golf" },
    { src: "/assets/images/galeria-02.jpg", alt: "Un hoyo con curvas y bardas rojo y crema" },
    { src: "/assets/images/galeria-03.jpg", alt: "Jugador a punto de tirar en un hoyo con rebotes" },
    { src: "/assets/images/galeria-04.jpg", alt: "Festejo de cumpleaños en la pista" },
    { src: "/assets/images/galeria-05.jpg", alt: "Torneo entre amigos" },
    { src: "/assets/images/galeria-06.jpg", alt: "La entrada de Pit Stop Mini Golf" },
    { src: "/assets/images/galeria-07.jpg", alt: "Familia jugando minigolf" },
    { src: "/assets/images/galeria-08.jpg", alt: "Putters y bolas listos para jugar" },
    { src: "/assets/images/galeria-09.jpg", alt: "Amigos celebrando un hoyo en uno" },
    { src: "/assets/images/galeria-10.jpg", alt: "Equipo de una empresa en la pista" },
    { src: "/assets/images/galeria-11.jpg", alt: "La pista de noche, con las luces prendidas" },
    { src: "/assets/images/galeria-12.jpg", alt: "La pista de go-karts vista desde el minigolf" },
  ],
};

export const COMO_LLEGAR = {
  facts: [
    { label: "Dirección", value: BRAND.address },
    ...HORARIOS.map(({ label, value }) => ({ label, value })),
  ] as Fact[],
  mapsButton: "Abrir en Google Maps",
};

// ---------- reservas ----------

export const RESERVAR = {
  // value (también para /?tipo=…#reservar) → texto que se muestra y que llega en el lead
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
  back: "Volver al inicio",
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

// ---------- juego (popup) ----------

export const PARQUE = {
  hint: "Jala la bola hacia atrás y suelta.",
  hint2: "Toca un letrero para conocer más del lugar.",
  water: "¡Al agua! Esa sí cuenta. Tira otra vez.",
  sunk: "¡Adentro! Eso estuvo machín.",
  loading: "Calentando el putter…",
  play: "Jugar ahora",
  dialog: "Juego Pit Stop Mini Golf",
  close: "Cerrar juego",
  bubble: "Clic y conoce más",
  bubbleTouch: "Toca y conoce más",
};

// ---------- aviso de privacidad ----------
// Texto base simplificado. Debe revisarlo un abogado. Al completar los datos, quitar el noindex en lib/metadata.ts.

export const AVISO = {
  title: "Aviso de privacidad",
  metaTitle: "Aviso de privacidad | Pit Stop Mini Golf",
  metaDescription:
    "Aviso de privacidad de Pit Stop Mini Golf: qué datos personales recabamos, para qué los usamos y cómo ejercer tus derechos ARCO.",
  company: "[RAZÓN SOCIAL]",
  address: "[DOMICILIO]",
  email: "[CORREO DE CONTACTO]",
  updated: "[FECHA DE ACTUALIZACIÓN]",
};
