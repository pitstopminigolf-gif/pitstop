"use client";

// Formularios de contacto. Los dos registran el lead en /api/leads y después abren WhatsApp.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ESCRIBENOS, RESERVAR } from "@/content/sections";
import { HONEYPOT, todayMx, validateLead, type LeadErrors, type LeadType } from "@/lib/lead-schema";
import { sendLead } from "@/lib/lead-client";
import { scrollToTarget } from "@/lib/scroll";
import IconBanderaGreenPs from "@/components/brand/icons/IconBanderaGreenPs";
import { CloseIcon } from "./NavBar";

// ---------- piezas ----------

function Field({
  id,
  label,
  optional,
  error,
  span,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  span?: 4 | 6 | 12; // columnas del grid de 12 en escritorio
  children: React.ReactNode;
}) {
  return (
    <div className={`field${span ? ` col-${span}` : ""}`}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="field-opt"> (opcional)</span> : <span className="field-req" aria-hidden="true"> *</span>}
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
    <div className="field-check">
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

const Spinner = () => <span className="spinner" aria-hidden="true" />;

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

  const reset = useCallback(() => {
    setSent(false);
    setErrors({});
  }, []);

  return { errors, sending, sent, reset, onSubmit, onChange };
}

/** Error que no es de un campo visible (p. ej. el servidor rechazó la solicitud sin decir qué campo). */
function GeneralError({ errors, fields }: { errors: LeadErrors; fields: string[] }) {
  const general = Object.keys(errors).some((k) => !fields.includes(k));
  return general ? (
    <p className="form-error col-12" role="alert">
      {RESERVAR.generalError}
    </p>
  ) : null;
}
const RESERVA_FIELDS = ["nombre", "telefono", "correo", "visita", "fecha", "hora", "personas", "privacidad"];
const WA_FIELDS = ["nombre", "telefono", "privacidad"];

// ---------- reserva (#reservar) ----------

export function ReservaForm() {
  const { errors, sending, sent, reset, onSubmit, onChange } = useLeadForm("reserva");
  const [minDate, setMinDate] = useState<string>();
  const [visita, setVisita] = useState("");
  useEffect(() => {
    setMinDate(todayMx());
    // ?tipo=cumpleanos|empresa|torneo|libre|otro llega con el tipo ya elegido
    const pick = (search: string) => {
      const tipo = new URLSearchParams(search).get("tipo") ?? "";
      if (RESERVAR.visitTypes.some((t) => t.value === tipo)) setVisita(tipo);
    };
    pick(window.location.search);
    // ya en la landing, los botones que llevan aquí cambian el tipo (aunque la URL sea la misma)
    // y, si ya se había enviado una solicitud, vuelven a mostrar el formulario
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#reservar"]');
      if (!link) return;
      reset();
      pick(link.search);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [reset]);

  // los comentarios empiezan en 2 líneas y crecen hasta 4
  const grow = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget;
    t.style.height = "auto";
    t.style.height = `${t.scrollHeight + (t.offsetHeight - t.clientHeight)}px`;
  };

  // la confirmación reemplaza al formulario (más alto): se lleva a la vista y recibe el foco
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!sent) return;
    done.current?.focus({ preventScroll: true });
    scrollToTarget(done.current, "center");
  }, [sent]);

  if (sent)
    return (
      <div className="form-done" role="status" ref={done} tabIndex={-1}>
        <IconBanderaGreenPs width={96} />
        <p>{RESERVAR.success}</p>
        <Link href="/" className="btn btn-secondary">
          {RESERVAR.back}
        </Link>
      </div>
    );

  return (
    <form className="form form-grid" noValidate onSubmit={onSubmit} onChange={onChange} aria-describedby="r-req">
      <p className="sr-only" id="r-req">
        Los campos con * son obligatorios.
      </p>
      <Field id="r-nombre" label="Nombre" error={errors.nombre} span={6}>
        <input name="nombre" type="text" autoComplete="name" required maxLength={80} {...a11y("r-nombre", errors.nombre)} />
      </Field>
      <Field id="r-telefono" label="Teléfono (10 dígitos)" error={errors.telefono} span={6}>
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
      <Field id="r-correo" label="Correo" optional error={errors.correo} span={6}>
        <input name="correo" type="email" autoComplete="email" maxLength={120} {...a11y("r-correo", errors.correo)} />
      </Field>
      <Field id="r-visita" label="Tipo de visita" error={errors.visita} span={6}>
        <select name="visita" required value={visita} onChange={(e) => setVisita(e.target.value)} {...a11y("r-visita", errors.visita)}>
          <option value="" disabled>
            Elige una opción
          </option>
          {RESERVAR.visitTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="r-fecha" label="Fecha" error={errors.fecha} span={4}>
        <input name="fecha" type="date" min={minDate} required {...a11y("r-fecha", errors.fecha)} />
      </Field>
      <Field id="r-hora" label="Hora" error={errors.hora} span={4}>
        <select name="hora" required defaultValue="" {...a11y("r-hora", errors.hora)}>
          <option value="" disabled>
            Elige
          </option>
          {RESERVAR.times.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field id="r-personas" label="Personas" error={errors.personas} span={4}>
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
      <Field id="r-comentarios" label="Comentarios" optional span={12}>
        <textarea id="r-comentarios" name="comentarios" rows={2} data-lenis-prevent maxLength={1000} onInput={grow} />
      </Field>
      <Honeypot prefix="r" />
      <GeneralError errors={errors} fields={RESERVA_FIELDS} />
      <div className="form-end col-12">
        <PrivacyCheck prefix="r" error={errors.privacidad} />
        <button type="submit" className="btn btn-primary form-submit" disabled={sending} aria-busy={sending}>
          {sending && <Spinner />}
          {sending ? RESERVAR.sending : RESERVAR.submit}
        </button>
      </div>
    </form>
  );
}

// ---------- botón flotante de WhatsApp ----------

const OPEN_WA = "pitstop:whatsapp";

/** Botón del footer: abre el mismo mini formulario que el botón flotante. */
export function WhatsAppButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn btn-primary" aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event(OPEN_WA))}>
      <WhatsIcon />
      {label}
    </button>
  );
}

export function WhatsAppFab({ hidden }: { hidden: boolean }) {
  const [open, setOpen] = useState(false);
  const { errors, sending, sent, onSubmit, onChange } = useLeadForm("whatsapp");
  const button = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const opener = useRef<HTMLElement | null>(null); // botón que lo abrió: el flotante o el del footer

  // foco al primer campo al abrir; de regreso al botón que lo abrió al cerrar
  useEffect(() => {
    if (open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      box.current?.querySelector<HTMLElement>("input")?.focus();
    } else if (wasOpen.current) {
      const back = opener.current;
      (back?.isConnected && back !== document.body ? back : button.current)?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_WA, onOpen);
    return () => window.removeEventListener(OPEN_WA, onOpen);
  }, []);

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
    <div className="fab-wrap" hidden={hidden}>
      {open && (
        <>
          <div className="fab-backdrop" aria-hidden="true" />
          <div
            ref={box}
            className="fab-pop"
            data-lenis-prevent
            role="dialog"
            aria-modal="false"
            aria-labelledby="wa-title"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                setOpen(false);
              }
            }}
          >
            <div className="fab-pop-head">
              <h2 id="wa-title">{ESCRIBENOS.title}</h2>
              <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Cerrar">
                <CloseIcon />
              </button>
            </div>
            <p className="fab-intro">{ESCRIBENOS.intro}</p>
            <form className="form" noValidate onSubmit={onSubmit} onChange={onChange}>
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
              <GeneralError errors={errors} fields={WA_FIELDS} />
              <PrivacyCheck prefix="w" error={errors.privacidad} />
              <button type="submit" className="btn btn-primary btn-block form-submit" disabled={sending} aria-busy={sending}>
                {sending ? <Spinner /> : <WhatsIcon />}
                {sending ? RESERVAR.sending : ESCRIBENOS.submit}
              </button>
              <p className="form-status" role="status">
                {sent && ESCRIBENOS.success}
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
        <span className="fab-label">{ESCRIBENOS.button}</span>
      </button>
    </div>
  );
}
