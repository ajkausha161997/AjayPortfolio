import { z } from "zod";

z.config({ jitless: true }); // zod's compiler needs eval, which the CSP forbids

const line = (max: number) => z.string().trim().max(max).regex(/^[^\r\n]*$/, "Use a single line.");

/** Shared by the form and the API route, so both apply the same rules. */
export const contactSchema = z.object({
  name: line(100).min(2, "Enter your name."),
  email: z.email("Enter a valid email address, like name@company.com.").max(200),
  subject: line(150).default(""),
  message: z.string().trim().min(20, "Write at least 20 characters, so I can reply usefully.").max(4000, "Keep it under 4,000 characters."),
  /** Honeypot. People never see it; bots fill it in. */
  website: z.string().max(200).default(""),
});
export type ContactField = "name" | "email" | "subject" | "message";

export function fieldErrors(error: z.ZodError) {
  const out: Partial<Record<ContactField, string>> = {};
  for (const i of error.issues) out[i.path[0] as ContactField] ??= i.message;
  return out;
}
