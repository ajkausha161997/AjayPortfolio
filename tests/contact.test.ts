import test from "node:test";
import assert from "node:assert/strict";
import { contactSchema, fieldErrors } from "../lib/contact.ts";

const ok = { name: "Priya", email: "priya@example.com", subject: "", message: "We have an AppSec lead role open." };
test("accepts a normal message", () => assert.ok(contactSchema.safeParse(ok).success));
test("rejects line breaks in header fields", () => { for (const k of ["name", "subject"]) assert.ok(!contactSchema.safeParse({ ...ok, [k]: "Hello\r\nBcc: x@example.com" }).success, k); });
test("gives one clear error per field", () => {
  const r = contactSchema.safeParse({ name: "", email: "nope", message: "hi" });
  assert.ok(!r.success);
  assert.deepEqual(Object.keys(fieldErrors(r.error)).sort(), ["email", "message", "name"]);
});
