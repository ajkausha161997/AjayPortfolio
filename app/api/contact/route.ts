import { contactSchema, fieldErrors } from "@/lib/contact";
import { allow } from "@/lib/rate-limit";

const MAX_BYTES = 16_000;
const reply = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  // Browsers always send Origin on POST, so a missing or foreign one is not our form.
  const origin = req.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get("host")) return reply(403, { error: "forbidden" });
  if (!req.headers.get("content-type")?.startsWith("application/json")) return reply(415, { error: "json_only" });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return reply(413, { error: "too_large" });

  // Vercel sets x-real-ip itself. Behind another proxy, make sure it does the same.
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!(await allow(ip))) return reply(429, { error: "rate_limited" });

  let json: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BYTES) return reply(413, { error: "too_large" });
    json = JSON.parse(text);
  } catch {
    return reply(400, { error: "bad_json" });
  }
  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) return reply(422, { error: "invalid", fields: fieldErrors(parsed.error) });
  const { name, email, subject, message, website } = parsed.data;
  if (website) return reply(200, { ok: true }); // a bot: accept and drop

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) return reply(503, { error: "not_configured" });
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: CONTACT_FROM, to: [CONTACT_TO], reply_to: email, subject: `Portfolio: ${subject || `message from ${name}`}`, text: `From: ${name} <${email}>\n\n${message}` }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}`);
  } catch (e) {
    console.error("contact email failed", e);
    return reply(502, { error: "send_failed" });
  }
  return reply(200, { ok: true });
}
