import { NextResponse } from "next/server";
import { HONEYPOT, validateLead } from "@/lib/lead-schema";
import { saveLead } from "@/lib/leads";

const MAX_BODY = 8_000; // bytes: un lead real pesa menos de 2 KB

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return NextResponse.json({ ok: false }, { status: 413 });
    body = JSON.parse(text);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("no es un objeto");
  } catch {
    return NextResponse.json({ ok: false, error: "JSON no válido" }, { status: 400 });
  }

  // un bot llenó el campo oculto: respondemos como si nada y no lo guardamos
  if (typeof body[HONEYPOT] === "string" && body[HONEYPOT].trim()) return NextResponse.json({ ok: true });

  const { lead, errors } = validateLead(body);
  if (!lead) return NextResponse.json({ ok: false, errors }, { status: 400 });

  try {
    await saveLead(lead);
  } catch (err) {
    console.error("[lead] no se pudo guardar", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
