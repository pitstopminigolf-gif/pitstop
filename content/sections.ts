// Todo el texto del sitio vive aquí. Cada sección es una ruta y un green del parque.
// Lo que está entre [corchetes] es información pendiente de confirmar con el cliente.

export type Fact = { label: string; value: string };

export const BRAND = {
  name: "Pitstop",
  tagline: "Minigolf",
  url: "https://pitstopminigolf.com",
  city: "[Ciudad]",
  whatsapp: "https://wa.me/520000000000", // [WhatsApp de reservas]
  instagram: "https://instagram.com/", // [Instagram]
  address: "[Calle, número, colonia, ciudad]",
  // URL "src" del iframe de Google Maps (Compartir → Insertar un mapa). Vacío = marco de espera.
  mapsEmbedUrl: "",
};

/** Abre Google Maps con la ruta hacia Pitstop. */
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${BRAND.name} ${BRAND.tagline}, ${BRAND.address}`,
)}`;

export type SectionId = "nosotros" | "precios" | "eventos" | "galeria" | "como-llegar";

export type Section = {
  id: SectionId;
  href: `/${SectionId}`;
  hole: number; // número del green en el parque (1 a 5)
  name: string; // nombre corto: letrero del green
  navLabel: string; // texto en la barra de navegación
  title: string; // titular de la página y del letrero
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
    title: "Haz una parada y juega.",
    metaTitle: "Nosotros: minigolf para todas las edades",
    metaDescription: `Pitstop es un minigolf en ${BRAND.city} para jugar con amigos, pareja o familia: un campo con curvas, rampas y turbos. No necesitas saber jugar.`,
  },
  {
    id: "precios",
    href: "/precios",
    hole: 2,
    name: "Precios",
    navLabel: "Precios y promos",
    title: "Lo que cuesta una vuelta.",
    metaTitle: "Precios y promociones",
    metaDescription: `Precios de Pitstop Minigolf en ${BRAND.city}: entrada general, niños, revancha y grupos. Putter y bola incluidos. Conoce las promos vigentes.`,
  },
  {
    id: "eventos",
    href: "/eventos",
    hole: 3,
    name: "Eventos",
    navLabel: "Eventos",
    title: "Cumpleaños, empresas y torneos.",
    metaTitle: "Eventos: cumpleaños, empresas y torneos",
    metaDescription: `Celebra tu cumpleaños, una salida de equipo o un torneo en Pitstop Minigolf, ${BRAND.city}. Apartamos el campo y llevamos el marcador. Cotiza por WhatsApp.`,
  },
  {
    id: "galeria",
    href: "/galeria",
    hole: 4,
    name: "Galería",
    navLabel: "Galería",
    title: "Así se ve una vuelta.",
    metaTitle: "Galería de fotos",
    metaDescription: `Fotos de Pitstop Minigolf en ${BRAND.city}: el campo, los hoyos, cumpleaños y torneos.`,
  },
  {
    id: "como-llegar",
    href: "/como-llegar",
    hole: 5,
    name: "Cómo llegar",
    navLabel: "Cómo llegar",
    title: "El último hoyo: la entrada.",
    metaTitle: "Cómo llegar, dirección y horarios",
    metaDescription: `Dirección, horarios y mapa de Pitstop Minigolf en ${BRAND.city}. Ven sin reservar o aparta tu horario por WhatsApp.`,
  },
];

export const sectionById = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;
export const sectionIndexOf = (path: string) => SECTIONS.findIndex((s) => s.href === path);

// ---------- contenido de cada página ----------

export const NOSOTROS = {
  body: [
    "Pitstop es un minigolf para frenar el día un rato: llegas, tomas tu putter y recorres el campo con tus amigos, tu pareja o tu familia.",
    "No necesitas saber jugar. Si ya embocaste un hoyo en este sitio, ya sabes lo suficiente.",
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
      "Los diseñamos para que el primer tiro siempre dé risa y el último siempre dé ganas de repetir.",
    ],
    facts: [
      { label: "Hoyo más difícil", value: "[Nombre del hoyo]" },
      { label: "Récord del campo", value: "[Golpes]" },
    ] as Fact[],
  },
};

export const PRECIOS = {
  body: ["Pagas por persona y juegas el recorrido completo. El putter y la bola van incluidos."],
  prices: [
    { label: "General", value: "[$000]" },
    { label: "Niños", value: "[$000]" },
    { label: "Revancha (2a vuelta)", value: "[$000]" },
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
  body: ["[Texto corto sobre las fotos]"],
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
  body: ["Ven sin reservar o aparta tu horario por WhatsApp para no esperar en fin de semana."],
  hours: [
    { label: "Lunes a jueves", value: "[00:00 – 00:00]" },
    { label: "Viernes a domingo", value: "[00:00 – 00:00]" },
  ] as Fact[],
};
