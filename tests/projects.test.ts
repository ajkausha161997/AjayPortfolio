import assert from "node:assert/strict";
import { test } from "node:test";
import { projects } from "../content/projects.ts";

test("five projects, each with its own address and colour", () => {
  assert.equal(projects.length, 5);
  for (const key of ["slug", "accent", "name"] as const) assert.equal(new Set(projects.map((p) => p[key])).size, 5, key);
});
test("every project can fill its card and case study", () => {
  for (const p of projects) {
    for (const v of [p.summary, p.overview, p.challenge, p.solution, p.ownership, p.cta, p.demo]) assert.ok(v.length > 4, p.slug);
    assert.ok(p.badges.length >= 4 && p.contribution.length && p.flow.stages.length >= 3 && p.capabilities.length >= 3, p.slug);
  }
});
test("APEX says what is planned and claims no results", () => {
  const apex = projects[0];
  assert.equal(apex.status, "In development");
  assert.equal(apex.impact, undefined);
  for (const x of [...apex.flow.stages, ...apex.capabilities].filter((x) => /AI|Attack/.test(x.name))) assert.ok(("planned" in x && x.planned) || ("state" in x && x.state === "Planned"), x.name);
});
test("VAPT is spelled out wherever a case study first uses it", () => {
  for (const p of projects.filter((p) => /VAPT/.test(p.overview))) assert.match(p.overview, /Vulnerability Assessment and Penetration Testing \(VAPT\)/, p.slug);
  const first = projects.findIndex((p) => /VAPT/.test(p.name + p.summary));
  assert.match(projects[first].summary, /\(VAPT\)/);
});
