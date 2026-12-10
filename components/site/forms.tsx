"use client";

// Formularios de contacto. Los dos registran el lead en /api/leads y después abren WhatsApp.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RESERVAR } from "@/content/sections";
import { HONEYPOT, todayMx, validateLead, type LeadErrors, type LeadType } from "@/lib/lead-schema";
import { sendLead } from "@/lib/lead-client";

// ---------- piezas ----------

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {optional ? <span className="field-opt"> (opcional)</span> : <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Props de accesibilidad para un control con posible error. */
const a11y = (id: string, error?: string) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

function Honeypot({ prefix }: { prefix: string }) {
  return (
    <div className="hp" aria-hidden="true">
      <label htmlFor={`${prefix}-${HONEYPOT}`}>No llenar este campo</label>
      <input id={`${prefix}-${HONEYPOT}`} name={HONEYPOT} type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

function PrivacyCheck({ prefix, error }: { prefix: string; error?: string }) {
  const id = `${prefix}-privacidad`;
  return (
    <div className="field field-check">
      <input type="checkbox" name="privacidad" required {...a11y(id, error)} />
      <label htmlFor={id}>
        Acepto el <Link href="/aviso-de-privacidad">aviso de privacidad</Link>
      </label>
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

const WhatsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="wa-icon">
    <path
      fill="currentColor"
      d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"
    />
  </svg>
);

/** Lógica común: valida, marca errores, envía y abre WhatsApp. */
function useLeadForm(tipo: LeadType) {
  const [errors, setErrors] = useState<LeadErrors>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const raw: Record<string, unknown> = { ...Object.fromEntries(fd), tipo, privacidad: fd.get("privacidad") === "on" };
    const { lead, errors: found } = validateLead(raw);
    if (!lead) {
      setErrors(found);
      // foco en el primer campo con error, en el orden del formulario
      const first = Array.from(form.elements).find(
        (el) => el instanceof HTMLElement && (el as HTMLInputElement).name in found,
      ) as HTMLElement | undefined;
      first?.focus();
      return;
    }
    setErrors({});
    setSending(true);
    // sin await antes de esta llamada: en escritorio abre la pestaña dentro del clic
    const res = await sendLead(lead, String(fd.get(HONEYPOT) ?? ""));
    setSending(false);
    if (res.errors) setErrors(res.errors);
    else setSent(true);
  };

  // al corregir un campo se borra su error
  const onChange = (e: React.FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name;
    if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest);
  };

  return { errors, sending, sent, onSubmit, onChange };
}

// ---------- /reservar ----------

export function ReservaForm() {
  const { errors, sending, sent, onSubmit, onChange } = useLeadForm("reserva");
  const [minDate, setMinDate] = useState<string>();
  useEffect(() => setMinDate(todayMx()), []);

  return (
    <form className="form" noValidate onSubmit={onSubmit} onChange={onChange} aria-describedby="r-req">
      <p className="form-req" id="r-req">
        Los campos con * son obligatorios.
      </p>
      <Field id="r-nombre" label="Nombre" error={errors.nombre}>
        <input name="nombre" type="text" autoComplete="name" required maxLength={80} {...a11y("r-nombre", errors.nombre)} />
      </Field>
      <Field id="r-telefono" label="Teléfono (10 dígitos)" error={errors.telefono}>
        <input
          name="telefono"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="55 1234 5678"
          required
          maxLength={20}
          {...a11y("r-telefono", errors.telefono)}
        />
      </Field>
      <Field id="r-correo" label="Correo" optional error={errors.correo}>
        <input name="correo" type="email" autoComplete="email" maxLength={120} {...a11y("r-correo", errors.correo)} />
      </Field>
      <Field id="r-visita" label="Tipo de visita" error={errors.visita}>
        <select name="visita" required defaultValue="" {...a11y("r-visita", errors.visita)}>
          <option value="" disabled>
            Elige una opción
          </option>
          {RESERVAR.visitTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <div className="field-row">
        <Field id="r-fecha" label="Fecha" error={errors.fecha}>
          <input name="fecha" type="date" min={minDate} required {...a11y("r-fecha", errors.fecha)} />
        </Field>
        <Field id="r-hora" label="Hora" error={errors.hora}>
          <select name="hora" required defaultValue="" {...a11y("r-hora", errors.hora)}>
            <option value="" disabled>
              Elige
            </option>
            {RESERVAR.times.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="r-personas" label="Número de personas" error={errors.personas}>
        <input
          name="personas"
          type="number"
          inputMode="numeric"
          min={RESERVAR.minPeople}
          max={RESERVAR.maxPeople}
          step={1}
          required
          {...a11y("r-personas", errors.personas)}
        />
      </Field>
      <Field id="r-comentarios" label="Comentarios" optional>
        <textarea id="r-comentarios" name="comentarios" rows={3} maxLength={1000} />
      </Field>
      <Honeypot prefix="r" />
      <PrivacyCheck prefix="r" error={errors.privacidad} />

      <button type="submit" className="btn btn-red form-submit" disabled={sending} aria-busy={sending}>
        {sending ? "Enviando…" : "Enviar solicitud"}
      </button>
      <p className="form-note">Te confirmamos por WhatsApp.</p>
      <p className="form-status" role="status">
        {sent && "¡Listo! Recibimos tu solicitud. Mándanos el mensaje en WhatsApp para confirmarla."}
      </p>
    </form>
  );
}

// ---------- botón flotante de WhatsApp ----------

export function WhatsAppFab({ withPanel, hidden }: { withPanel: boolean; hidden: boolean }) {
  const [open, setOpen] = useState(false);
  const { errors, sending, sent, onSubmit, onChange } = useLeadForm("whatsapp");
  const button = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // foco al primer campo al abrir; de regreso al botón al cerrar
  useEffect(() => {
    if (open) box.current?.querySelector<HTMLElement>("input")?.focus();
    else if (wasOpen.current) button.current?.focus();
    wasOpen.current = open;
  }, [open]);

  // escritorio: un clic fuera lo cierra
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!box.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [open]);

  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]);

  return (
    <div className={`fab-wrap${withPanel ? " with-panel" : ""}`} hidden={hidden}>
      {open && (
        <>
          <div className="fab-backdrop" aria-hidden="true" />
          <div
            ref={box}
            className="fab-pop"
            role="dialog"
            aria-modal="false"
            aria-labelledby="wa-title"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation(); // que no cierre también el panel de la sección
                setOpen(false);
              }
            }}
          >
            <div className="fab-pop-head">
              <h2 id="wa-title">Escríbenos por WhatsApp</h2>
              <button type="button" className="fab-close" onClick={() => setOpen(false)} aria-label="Cerrar">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <form className="form form-mini" noValidate onSubmit={onSubmit} onChange={onChange}>
              <Field id="w-nombre" label="Nombre" error={errors.nombre}>
                <input name="nombre" type="text" autoComplete="name" required maxLength={80} {...a11y("w-nombre", errors.nombre)} />
              </Field>
              <Field id="w-telefono" label="Teléfono (10 dígitos)" error={errors.telefono}>
                <input
                  name="telefono"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="55 1234 5678"
                  required
                  maxLength={20}
                  {...a11y("w-telefono", errors.telefono)}
                />
              </Field>
              <Honeypot prefix="w" />
              <PrivacyCheck prefix="w" error={errors.privacidad} />
              <button type="submit" className="btn btn-wa form-submit" disabled={sending} aria-busy={sending}>
                <WhatsIcon />
                {sending ? "Enviando…" : "Abrir WhatsApp"}
              </button>
              <p className="form-status" role="status">
                {sent && "¡Listo! Te abrimos WhatsApp."}
              </p>
            </form>
          </div>
        </>
      )}
      <button
        ref={button}
        type="button"
        className="fab"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Escríbenos por WhatsApp"
      >
        <WhatsIcon />
        <span className="fab-label">Escríbenos</span>
      </button>
    </div>
  );
}
