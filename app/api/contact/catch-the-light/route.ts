import { NextResponse } from "next/server";
import { mailingSignupCorsHeaders } from "@/admin-lib/mailing-signup-origins";
import { createSupabaseServiceClient } from "@/admin-lib/supabase/service";

const MAX_BYTES = 32768;
const CONSENT_VERSION = "catch-the-light-creator-updates-v1";
const denied = () => NextResponse.json({ error: "Use the Catch the Light website to send this form." }, { status: 403, headers: { Vary: "Origin", "Cache-Control": "no-store" } });

export async function OPTIONS(request: Request) {
  const headers = mailingSignupCorsHeaders(request, "catch-the-light", process.env.NODE_ENV);
  const requested = (request.headers.get("access-control-request-headers") ?? "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
  if (!headers || request.headers.get("access-control-request-method") !== "POST" || requested.some(value => value !== "content-type")) return denied();
  headers.set("Access-Control-Allow-Methods", "POST");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.set("Allow", "POST, OPTIONS");
  return new NextResponse(null, { status: 204, headers });
}

export async function POST(request: Request) {
  const headers = mailingSignupCorsHeaders(request, "catch-the-light", process.env.NODE_ENV);
  if (!headers) return denied();
  const reply = (body: { ok: true; messageSaved: boolean; subscribed: boolean } | { error: string }, status = 200) => NextResponse.json(body, { status, headers });
  if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") return reply({ error: "Send form details as JSON." }, 415);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return reply({ error: "Request too large." }, 413);
  let value: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply({ error: "Send form details as JSON." }, 400);
    const chunks: Uint8Array[] = []; let length = 0;
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      length += part.value.byteLength;
      if (length > MAX_BYTES) { await reader.cancel(); return reply({ error: "Request too large." }, 413); }
      chunks.push(part.value);
    }
    const bytes = new Uint8Array(length); let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    value = JSON.parse(new TextDecoder().decode(bytes));
  } catch { return reply({ error: "We couldn’t read the form. Please try again." }, 400); }
  if (!value || typeof value !== "object" || Array.isArray(value)) return reply({ error: "Invalid form." }, 400);
  const input = value as Record<string, unknown>;
  if (typeof input.email !== "string" || (input.name !== undefined && typeof input.name !== "string") || (input.message !== undefined && typeof input.message !== "string") || (input.consent !== undefined && typeof input.consent !== "boolean") || (input.website !== undefined && typeof input.website !== "string")) return reply({ error: "Invalid form." }, 400);
  const name = ((input.name as string | undefined) ?? "").trim();
  const email = input.email.trim().toLowerCase();
  const message = ((input.message as string | undefined) ?? "").trim();
  const consent = input.consent === true;
  if (typeof input.website === "string" && input.website.trim()) return reply({ error: "We couldn’t accept this form. Please email Luke directly." }, 422);
  if (name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length > 5000) return reply({ error: "Enter a valid email and a message of up to 5,000 characters." }, 422);
  if (!message && !consent) return reply({ error: "Write a message or choose to receive updates." }, 422);
  if (consent && input.consentVersion !== CONSENT_VERSION) return reply({ error: "The signup wording has changed. Reload the page and try again." }, 422);
  try {
    // Both choices are committed by one database transaction; a message is not marketing consent.
    const { data, error } = await createSupabaseServiceClient().rpc("desk_submit_catch_the_light_contact", {
      p_email: email, p_name: name, p_message: message, p_subscribe: consent,
      p_consent_version: consent ? CONSENT_VERSION : null,
    }).abortSignal(AbortSignal.timeout(12000));
    if (error || data?.messageSaved !== Boolean(message) || data?.subscribed !== consent) throw new Error("Submission not acknowledged");
    return reply({ ok: true, messageSaved: data.messageSaved, subscribed: data.subscribed });
  } catch { return reply({ error: "We couldn’t confirm your submission. Please try again." }, 503); }
}
