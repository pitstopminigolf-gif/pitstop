// Todo el texto del sitio vive aquí. Cada hoyo del campo abre una sección.
// Lo que está entre [corchetes] es información pendiente de confirmar con el cliente.

export type Section = {
  id: string;
  hole: number;
  name: string; // nombre corto del hoyo (HUD y tarjeta)
  title: string; // titular dentro del pit board
  body: string[];
  facts?: { label: string; value: string }[];
  cta?: { label: string; href: string };
};

export const BRAND = {
  name: "Pitstop",
  tagline: "Minigolf",
  whatsapp: "https://wa.me/520000000000", // [WhatsApp de reservas]
  instagram: "https://instagram.com/", // [Instagram]
};

export const SECTIONS: Section[] = [
  {
    id: "salida",
    hole: 1,
    name: "Salida",
    title: "Haz una parada y juega.",
    body: [
      "Pitstop es un minigolf para frenar el día un rato: llegas, tomas tu putter y recorres el campo con tus amigos, tu pareja o tu familia.",
      "No necesitas saber jugar. Si ya embocaste este hoyo, ya sabes lo suficiente.",
    ],
    facts: [
      { label: "Hoyos", value: "[18]" },
      { label: "Duración aprox.", value: "[45–60 min]" },
      { label: "Edad", value: "Todas" },
    ],
  },
  {
    id: "pista",
    hole: 2,
    name: "La pista",
    title: "Un campo con curvas, rampas y turbos.",
    body: [
      "Cada hoyo tiene su truco: curvas cerradas, rebotes en las bardas y franjas de turbo que aceleran la bola.",
      "Los diseñamos para que el primer tiro siempre dé risa y el último siempre dé ganas de repetir.",
    ],
    facts: [
      { label: "Hoyo más difícil", value: "[Nombre del hoyo]" },
      { label: "Récord del campo", value: "[Golpes]" },
    ],
  },
  {
    id: "precios",
    hole: 3,
    name: "Precios",
    title: "Lo que cuesta una vuelta.",
    body: ["Pagas por persona y juegas el recorrido completo. El putter y la bola van incluidos."],
    facts: [
      { label: "General", value: "[$000]" },
      { label: "Niños", value: "[$000]" },
      { label: "Revancha (2a vuelta)", value: "[$000]" },
      { label: "Grupo de 6+", value: "[$000 c/u]" },
    ],
  },
  {
    id: "eventos",
    hole: 4,
    name: "Eventos",
    title: "Cumpleaños, equipos y torneos.",
    body: [
      "Apartamos el campo para tu cumpleaños, una salida con tu equipo de trabajo o un torneo entre amigos.",
      "Nosotros llevamos el marcador y la premiación; tú solo llegas con tu gente.",
    ],
    facts: [
      { label: "Capacidad", value: "[00 personas]" },
      { label: "Paquetes desde", value: "[$0,000]" },
    ],
    cta: { label: "Cotizar un evento", href: BRAND.whatsapp },
  },
  {
    id: "visitanos",
    hole: 5,
    name: "Visítanos",
    title: "Aquí está el último hoyo: la entrada.",
    body: ["Ven sin reservar o aparta tu horario por WhatsApp para no esperar en fin de semana."],
    facts: [
      { label: "Dirección", value: "[Calle, número, colonia, ciudad]" },
      { label: "Lunes a jueves", value: "[00:00 – 00:00]" },
      { label: "Viernes a domingo", value: "[00:00 – 00:00]" },
    ],
    cta: { label: "Reservar por WhatsApp", href: BRAND.whatsapp },
  },
];
