// Forma y validación de un lead. La usan los formularios (navegador) y /api/leads (servidor),
// así las dos validan exactamente igual.

import { RESERVAR } from "@/content/sections";

export type LeadType = "reserva" | "whatsapp";

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
export type UtmKey = (typeof UTM_KEYS)[number];

export type Lead = {
  tipo: LeadType;
  nombre: string;
  telefono: string; // 10 dígitos, sin lada de país
  correo?: string;
  visita?: string;
  fecha?: string; // AAAA-MM-DD
  hora?: string;
  personas?: number;
  comentarios?: string;
  privacidad: true;
  pagina_origen: string;
} & Partial<Record<UtmKey, string>>;

export type LeadErrors = Partial<Record<string, string>>;

/** Campo oculto contra bots: una persona nunca lo llena. */
export const HONEYPOT = "sitio_web";

const TZ = "America/Mexico_City";

/** Fecha de hoy en México como AAAA-MM-DD (el servidor corre en UTC). */
export function todayMx(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(),
  );
}

/** Deja solo los 10 dígitos de un celular de México; acepta +52, 52 o 521 al inicio. */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 13 && d.startsWith("521")) d = d.slice(3);
  else if (d.length === 12 && d.startsWith("52")) d = d.slice(2);
  return /^[1-9]\d{9}$/.test(d) ? d : null;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Revisa los datos crudos de un formulario o de la API. Devuelve el lead limpio o los errores por campo. */
export function validateLead(input: Record<string, unknown>): { lead?: Lead; errors: LeadErrors } {
  const errors: LeadErrors = {};
  const tipo = input.tipo === "reserva" || input.tipo === "whatsapp" ? input.tipo : null;
  if (!tipo) return { errors: { tipo: "Tipo de solicitud no válido." } };

  const nombre = str(input.nombre, 80);
  if (nombre.length < 2) errors.nombre = "Escribe tu nombre.";

  const telefono = normalizePhone(str(input.telefono, 30));
  if (!str(input.telefono, 30)) errors.telefono = "Escribe tu teléfono.";
  else if (!telefono) errors.telefono = "Debe ser un celular de 10 dígitos, p. ej. 55 1234 5678.";

  if (input.privacidad !== true && input.privacidad !== "on" && input.privacidad !== "true")
    errors.privacidad = "Necesitamos que aceptes el aviso de privacidad.";

  const lead: Lead = {
    tipo,
    nombre,
    telefono: telefono ?? "",
    privacidad: true,
    pagina_origen: str(input.pagina_origen, 200) || "/",
  };

  if (tipo === "reserva") {
    const correo = str(input.correo, 120);
    if (correo && !EMAIL.test(correo)) errors.correo = "Revisa el correo (o déjalo vacío).";
    else if (correo) lead.correo = correo;

    const visita = str(input.visita, 40);
    if (!RESERVAR.visitTypes.includes(visita)) errors.visita = "Elige el tipo de visita.";
    else lead.visita = visita;

    const fecha = str(input.fecha, 10);
    if (!DATE.test(fecha) || Number.isNaN(Date.parse(fecha))) errors.fecha = "Elige una fecha.";
    else if (fecha < todayMx()) errors.fecha = "La fecha ya pasó: elige hoy o un día después.";
    else lead.fecha = fecha;

    const hora = str(input.hora, 5);
    if (!RESERVAR.times.includes(hora)) errors.hora = "Elige una hora.";
    else lead.hora = hora;

    const personas = Number(str(String(input.personas ?? ""), 4));
    if (!Number.isInteger(personas) || personas < RESERVAR.minPeople || personas > RESERVAR.maxPeople)
      errors.personas = `Escribe un número de ${RESERVAR.minPeople} a ${RESERVAR.maxPeople}.`;
    else lead.personas = personas;

    const comentarios = str(input.comentarios, 1000);
    if (comentarios) lead.comentarios = comentarios;
  }

  for (const k of UTM_KEYS) {
    const v = str(input[k], 150);
    if (v) lead[k] = v;
  }

  return Object.keys(errors).length ? { errors } : { lead, errors };
}

/** "2026-12-12" → "sábado 12 de diciembre" */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/** Mensaje prellenado de WhatsApp con los datos del lead. */
export function whatsappText(lead: Pick<Lead, "tipo" | "nombre" | "visita" | "fecha" | "hora" | "personas">): string {
  const hola = `Hola, soy ${lead.nombre}.`;
  if (lead.tipo !== "reserva") return `${hola} Quiero información sobre Pit Stop Mini Golf.`;
  return [
    `${hola} Quiero reservar en Pit Stop Mini Golf:`,
    `• Tipo: ${lead.visita}`,
    `• Fecha: ${lead.fecha ? formatDate(lead.fecha) : ""}`,
    `• Hora: ${lead.hora}`,
    `• Personas: ${lead.personas}`,
  ].join("\n");
}
