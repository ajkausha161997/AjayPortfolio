import assert from "node:assert/strict";
import { test } from "node:test";
import { expertise, filters, languages, layers, shift, spans } from "../content/expertise.ts";

test("every filter shows cards, and every row is full", () => {
  for (const f of filters) {
    const ids = expertise.filter((a) => f.id === "all" || a.in.includes(f.id)).map((a) => a.id);
    assert.ok(ids.length, f.id);
    for (const cols of [2, 3] as const) {
      let x = 0;
      for (const s of spans(ids, cols)) { assert.ok(x + s <= cols, `${f.id} overflows at ${cols}`); x = (x + s) % cols; }
      assert.equal(x, 0, `${f.id} leaves a gap at ${cols} columns`);
    }
  }
});
test("no skill from the old section was lost", () => {
  const all = expertise.flatMap((a) => a.items.map((i) => i.name.toLowerCase())).join("|");
  for (const s of ["penetration testing", "web", "api", "mobile", "thick client", "cloud", "bug bounty triage", "secure sdlc", "threat modelling", "architecture review", "secure code review", "risk prioritisation", "jenkins", "github actions", "gitlab ci", "bitbucket pipelines", "secret scanning", "container security", "infrastructure as code", "aws security", "wiz", "prowler", "scout suite", "qualys", "java", "python", "javascript", "c#", "kotlin", "swift", "burp suite", "checkmarx", "snyk", "fortify", "contrast", "codeql", "semgrep", "bandit", "mobsf", "frida", "ghidra", "jadx", "ilspy", "wireshark", "fiddler", "asvs", "masvs", "mastg", "nist 800-53", "iso 27001", "pci dss", "hipaa", "cert-in", "cwe", "sans", "mitre att&ck", "vapt lifecycle automation", "policy gates", "ai-assisted", "jira", "kpi", "executive reporting"]) assert.ok(all.includes(s), s);
});
test("layers part around the selected one", () => {
  assert.deepEqual(layers.map((_, i) => shift(i, 2)), [1, 1, 0, -1, -1]);
  assert.deepEqual(layers.map((_, i) => shift(i, -1)), [0, 0, 0, 0, 0]);
});
test("languages match the resume", () => assert.deepEqual(languages.map((l) => l.name), ["Java", "Python", "JavaScript", "C#", "Kotlin", "Swift"]));
