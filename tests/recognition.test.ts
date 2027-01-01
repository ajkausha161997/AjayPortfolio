import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { awards, certifications, education, inProgress } from "../content/recognition.ts";

test("two first places, each with photos that exist and are described", () => {
  assert.deepEqual(awards.map((a) => a.place), ["1st Place", "1st Place"]);
  assert.deepEqual(awards.map((a) => a.photos.length), [1, 2]);
  for (const p of awards.flatMap((a) => a.photos)) { assert.ok(existsSync(`public${p.src}`), p.src); assert.ok(p.alt.length > 30 && p.title && p.caption, p.src); }
});
test("the scoreboard is never cropped", () => assert.ok(awards[1].photos[1].whole));
test("a certificate link is only ever a real https address", () => { for (const c of certifications) assert.ok(c.url === undefined || /^https:\/\/\S+\.\S+/.test(c.url), c.name); });
test("certificates in progress are never listed as earned", () => { for (const c of inProgress) assert.ok(!certifications.some((x) => x.name.includes(c.name) || x.name.includes(c.short)), c.short); });
test("education dates run forwards", () => { assert.ok(education.from.year < education.to.year); });
test("JPEG photos carry no camera or location data", () => {
  for (const p of awards.flatMap((a) => a.photos).filter((p) => p.src.endsWith(".jpg"))) assert.equal(readFileSync(`public${p.src}`).indexOf("Exif\0"), -1, p.src);
});
