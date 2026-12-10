// Único punto donde se guarda y se avisa de un lead nuevo. Solo corre en el servidor (/api/leads).

import type { Lead } from "./lead-schema";

export type StoredLead = Lead & { recibido: string };

export async function saveLead(lead: Lead): Promise<void> {
  const record: StoredLead = { ...lead, recibido: new Date().toISOString() };

  // TODO: guardar en base de datos (insertar `record` en la tabla de leads).

  // TODO: enviar correo con Resend al equipo de Pit Stop con los datos del lead
  //       (y, si dejó correo en una reserva, un acuse al cliente).

  // Por ahora solo queda en los logs de Vercel (Logs → filtrar por "[lead]").
  console.log("[lead]", JSON.stringify(record));
}
