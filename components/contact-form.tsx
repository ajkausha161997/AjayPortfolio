"use client";
import { Send } from "lucide-react";
import { useRef, useState } from "react";
import type { ContactField } from "@/lib/contact";

type State = "idle" | "sending" | "sent" | "failed" | "limited";

export function ContactForm({ email }: { email: string }) {
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const form = useRef<HTMLFormElement>(null);

  const showErrors = (e: typeof errors) => {
    setErrors(e); setState("idle");
    const first = (["name", "email", "subject", "message"] as const).find((k) => e[k]);
    if (first) form.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
  };
  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const values = Object.fromEntries(new FormData(form.current!));
    setState("sending");
    try {
      const { contactSchema, fieldErrors } = await import("@/lib/contact"); // loaded on first use
      const parsed = contactSchema.safeParse(values);
      if (!parsed.success) return showErrors(fieldErrors(parsed.error));
      setErrors({});
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (r.status === 422) return showErrors((await r.json()).fields);
      if (r.ok) form.current?.reset();
      setState(r.ok ? "sent" : r.status === 429 ? "limited" : "failed");
    } catch { setState("failed"); }
  }
  const field = (name: ContactField, label: React.ReactNode, extra: object = {}) => {
    const props = { id: name, name, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${name}-err` : undefined, ...extra };
    return (
      <div className="field">
        <label htmlFor={name}>{label}</label>
        {name === "message" ? <textarea rows={5} {...props} /> : <input {...props} />}
        {errors[name] && <p id={`${name}-err`} className="err">{errors[name]}</p>}
      </div>
    );
  };
  const direct = <a className="text-link underline underline-offset-4" href={`mailto:${email}`}>{email}</a>;
  return (
    <form ref={form} onSubmit={submit} noValidate className="ct-form">
      <h3>Send a message</h3>
      <div className="grid gap-5 sm:grid-cols-2">{field("name", "Name", { autoComplete: "name", required: true })}{field("email", "Email", { type: "email", autoComplete: "email", required: true })}</div>
      {field("subject", <>Subject <small>(optional)</small></>)}
      {field("message", "Message", { required: true })}
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button type="submit" className="btn btn-hi ct-send" disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send message"}<Send size={18} aria-hidden /></button>
      <p role="status" className="empty:hidden">
        {state === "sent" && "Message sent. I’ll reply by email."}
        {state === "limited" && <>That’s several messages in an hour. Please email me at {direct}.</>}
        {state === "failed" && <>Your message wasn’t sent. Please email me at {direct}. Your text is still here to copy.</>}
      </p>
    </form>
  );
}
