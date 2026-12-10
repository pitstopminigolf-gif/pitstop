// Envío de leads desde el navegador: registra el lead y luego abre WhatsApp, pase lo que pase con la API.

import { BRAND } from "@/content/sections";
import { UTM_KEYS, whatsappText, type Lead, type LeadErrors } from "./lead-schema";

const UTM_STORE = "pitstop_utm";

/** Guarda los utm_* de la URL de llegada: al navegar dentro del sitio se pierden de la barra de direcciones. */
export function rememberUtm() {
  try {
    const q = new URLSearchParams(window.location.search);
    const found = Object.fromEntries(UTM_KEYS.flatMap((k) => (q.get(k) ? [[k, q.get(k)!]] : [])));
    if (Object.keys(found).length) sessionStorage.setItem(UTM_STORE, JSON.stringify(found));
  } catch {
    // sin sessionStorage (modo privado estricto): solo se usan los de la URL actual
  }
}

function utm(): Record<string, string> {
  let stored: Record<string, string> = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(UTM_STORE) || "{}");
  } catch {}
  const q = new URLSearchParams(window.location.search);
  const now = Object.fromEntries(UTM_KEYS.flatMap((k) => (q.get(k) ? [[k, q.get(k)!]] : [])));
  return { ...stored, ...now };
}

/** Celular o tableta: ahí WhatsApp se abre en la misma pestaña (la app lo toma). */
const isMobile = () =>
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)); // iPad con iPadOS

export const whatsappUrl = (text: string) => `${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

export type SendResult = { errors?: LeadErrors };

/**
 * Llamar DIRECTO en el manejador del submit (antes de cualquier await).
 * En escritorio la pestaña de WhatsApp se abre en el mismo clic, para que el navegador no la bloquee,
 * y recibe la URL cuando termina el POST. En celular se navega con location.href al terminar.
 */
export async function sendLead(lead: Omit<Lead, "pagina_origen">, honeypot: string): Promise<SendResult> {
  const mobile = isMobile();
  const tab = mobile ? null : window.open("", "_blank");
  if (tab) {
    tab.opener = null;
    tab.document.title = "Abriendo WhatsApp…";
    tab.document.body.textContent = "Abriendo WhatsApp…";
  }

  const payload = { ...lead, pagina_origen: window.location.pathname, ...utm(), sitio_web: honeypot };
  let ok = false;
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
      keepalive: true,
    });
    window.clearTimeout(timer);
    // datos rechazados por el servidor: se muestran en el formulario y no se abre WhatsApp
    if (res.status === 400) {
      const data = await res.json().catch(() => ({}));
      if (data?.errors && Object.keys(data.errors).length) {
        tab?.close();
        return { errors: data.errors };
      }
    }
    ok = res.ok;
  } catch {
    // red caída o tiempo agotado: igual abrimos WhatsApp, el contacto no se pierde
  }

  if (ok) {
    const w = window as DataLayerWindow;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: "generate_lead", lead_type: lead.tipo });
  }

  const url = whatsappUrl(whatsappText(lead));
  if (tab && !tab.closed) {
    tab.location.href = url;
    return {};
  }
  // el navegador bloqueó la pestaña previa (o es celular): WhatsApp en esta misma pestaña
  const retry = mobile ? null : window.open(url, "_blank");
  if (retry) retry.opener = null;
  else window.location.href = url;
  return {};
}
