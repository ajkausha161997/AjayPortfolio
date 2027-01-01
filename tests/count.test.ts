import assert from "node:assert/strict";
import { test } from "node:test";
import { countAt, parseCount } from "../lib/count.ts";

test("counters start at zero, never overshoot and end on the exact figure", () => {
  for (const value of ["8", "1,000+", "10+"]) {
    const { n } = parseCount(value);
    assert.equal(countAt(value, 0), "0");
    assert.equal(countAt(value, 1), value);
    let last = 0;
    for (let p = 0; p <= 1; p += 0.01) { const now = parseCount(countAt(value, p)).n; assert.ok(now >= last && now <= n, `${value} at ${p}`); last = now; }
  }
  assert.equal(parseCount("1,000+").n, 1000);
});
