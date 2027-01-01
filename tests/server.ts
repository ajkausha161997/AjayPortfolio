// Checks the production server. Run `npm run build` first.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { pathToFileURL } from "node:url";

const servers: ChildProcess[] = [];
async function start(port: number, env: Record<string, string>) {
  const p = spawn(process.execPath, ["--import", pathToFileURL("tests/stub-email.mjs").href, "node_modules/next/dist/bin/next", "start", "-p", String(port)],
    { env: { ...process.env, RESEND_API_KEY: "", UPSTASH_REDIS_REST_URL: "", ...env }, stdio: "ignore" });
  servers.push(p);
  for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${port}/robots.txt`); return; } catch { await new Promise((r) => setTimeout(r, 250)); } }
  throw new Error("server did not start");
}
const A = "http://localhost:3911", B = "http://localhost:3912";
before(() => Promise.all([start(3911, { RESEND_API_KEY: "stub", CONTACT_TO: "owner@example.com", CONTACT_FROM: "site@example.com" }), start(3912, {})]));
after(() => servers.forEach((s) => s.kill()));

const good = { name: "Priya", email: "priya@example.com", message: "We have an AppSec lead role open." };
let n = 0;
const post = (body: unknown, h: Record<string, string> = {}, base = A) => fetch(`${base}/api/contact`, {
  method: "POST", headers: { origin: base, "content-type": "application/json", "x-real-ip": `10.0.0.${++n}`, ...h }, body: typeof body === "string" ? body : JSON.stringify(body),
});

test("pages respond, and unknown ones are 404", async () => {
  for (const p of ["/", "/projects/apex", "/projects/cybersure", "/sitemap.xml", "/robots.txt", "/opengraph-image", "/Ajay_Kaushal_Resume.pdf"]) assert.equal((await fetch(A + p)).status, 200, p);
  for (const p of ["/nope", "/projects/nope", "/writing"]) assert.equal((await fetch(A + p)).status, 404, p);
});
test("security headers and a fresh nonce on every page", async () => {
  const [a, b] = await Promise.all([fetch(A), fetch(A)]);
  const nonce = (r: Response) => r.headers.get("content-security-policy")!.match(/'nonce-([^']+)'/)![1];
  assert.notEqual(nonce(a), nonce(b));
  const csp = a.headers.get("content-security-policy")!;
  assert.match(csp, /'strict-dynamic'/); assert.match(csp, /frame-ancestors 'none'/); assert.doesNotMatch(csp.split("style-src")[0], /unsafe/);
  for (const [k, v] of [["x-content-type-options", "nosniff"], ["x-frame-options", "DENY"]]) assert.equal(a.headers.get(k), v);
  for (const k of ["strict-transport-security", "referrer-policy", "permissions-policy"]) assert.ok(a.headers.get(k), k);
  assert.equal(a.headers.get("x-powered-by"), null);
  const html = await a.text();
  for (const s of html.match(/<script(?![^>]*ld\+json)[^>]*>/g)!) assert.ok(s.includes(`nonce="${nonce(a)}"`), s);
});
test("every internal link resolves", async () => {
  const html = await (await fetch(A)).text();
  const hrefs = new Set([...html.matchAll(/<a[^>]*href="([^"]+)"/g)].map((m) => m[1]).filter((h) => h.startsWith("/") || h.startsWith("#")));
  for (const h of hrefs) {
    const [p, id] = h.split("#");
    if (p && p !== "/") assert.equal((await fetch(A + p)).status, 200, h);
    if (id) assert.ok(html.includes(`id="${id}"`), h);
  }
});
test("contact API", async (t) => {
  await t.test("sends a valid message", async () => assert.equal((await post(good)).status, 200));
  await t.test("reports a provider failure", async () => assert.equal((await post({ ...good, message: "FAIL-SEND and some more words" })).status, 502));
  await t.test("says when email is not set up", async () => assert.equal((await post(good, {}, B)).status, 503));
  await t.test("refuses other origins", async () => { assert.equal((await post(good, { origin: "https://evil.example" })).status, 403); assert.equal((await post(good, { origin: "null" })).status, 403); });
  await t.test("refuses other content types", async () => assert.equal((await post("a=1", { "content-type": "text/plain" })).status, 415));
  await t.test("refuses bad JSON", async () => assert.equal((await post("{")).status, 400));
  await t.test("refuses large bodies", async () => assert.equal((await post({ ...good, message: "x".repeat(20_000) })).status, 413));
  await t.test("returns field errors", async () => { const r = await post({ name: "", email: "x", message: "" }); assert.equal(r.status, 422); assert.deepEqual(Object.keys((await r.json()).fields).sort(), ["email", "message", "name"]); });
  await t.test("quietly drops honeypot hits", async () => assert.equal((await post({ ...good, website: "spam", message: "FAIL-SEND and some more words" })).status, 200));
  await t.test("limits to five an hour per address", async () => { const codes = []; for (let i = 0; i < 6; i++) codes.push((await post(good, { "x-real-ip": "10.9.9.9" })).status); assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]); });
  await t.test("only accepts POST", async () => assert.equal((await fetch(`${A}/api/contact`)).status, 405));
});
