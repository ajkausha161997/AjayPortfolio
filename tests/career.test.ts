import test from "node:test";
import assert from "node:assert/strict";
import { duration, flight, period } from "../lib/career.ts";
import { careerStats, roles } from "../content/portfolio.ts";

test("periods and durations", () => {
  assert.equal(period("2018-03", "2018-08"), "Mar 2018 – Aug 2018");
  assert.equal(period("2025-08"), "Aug 2025 – Present");
  assert.equal(duration("2018-03", "2018-08"), "6 mos");
  assert.equal(duration("2019-06", "2021-03"), "1 yr 10 mos");
  assert.equal(duration("2024-01", "2025-12"), "2 yrs");
});
test("the ball starts and lands on its milestones, and peaks halfway", () => {
  const a = { x: 0, y: 100 }, b = { x: 200, y: 100 };
  assert.deepEqual(flight(a, b, 0, 64, false), a);
  assert.deepEqual(flight(a, b, 1, 64, false), b);
  assert.equal(flight(a, b, 0.5, 64, false).y, 36);
  const down = flight({ x: 0, y: 0 }, { x: 0, y: 500 }, 1, 40, true);
  assert.equal(Math.round(down.y), 500); assert.equal(Math.round(down.x), 0);
});
test("career facts add up", () => {
  assert.equal(roles.length, 5);
  assert.equal(careerStats[1].value, "4");
  assert.deepEqual([...roles].sort((a, b) => b.start.localeCompare(a.start)), roles); // newest first
  assert.equal(roles.filter((r) => !r.end).length, 1);
});
