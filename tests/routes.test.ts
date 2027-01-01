import test from "node:test";
import assert from "node:assert/strict";
import { allRoutes, bestNext, edges, edgeState, ids, info, nodeState, nodes, openRoutes, pointOn, summary, type NodeId } from "../lib/routes.ts";

const hardenable = ids.filter((id) => info(id).control);
test("five routes are open at the start", () => assert.equal(allRoutes.length, 5));
test("no single control closes every route", () => { for (const k of hardenable) assert.ok(openRoutes(new Set([k])).length > 0, k); });
test("two controls can close every route, as the lab claims", () => assert.ok(hardenable.some((a) => hardenable.some((b) => !openRoutes(new Set([a, b])).length))));
test("encrypting the data closes no route", () => assert.equal(openRoutes(new Set(["data"])).length, 5));

test("the score matches the open routes for every possible set of controls", () => {
  for (let m = 0; m < 2 ** hardenable.length; m++) {
    const applied = new Set(hardenable.filter((_, i) => m & (1 << i))), s = summary(applied);
    // Counted another way: a route is closed when it passes through any protected component.
    const closed = allRoutes.filter((r) => r.some((id) => id !== "data" && applied.has(id))).length;
    assert.equal(s.closed, closed); assert.equal(s.open.length + s.closed, 5); assert.equal(s.score, closed * 20); assert.equal(s.controls, applied.size);
    assert.equal(s.level, s.score === 100 ? "done" : s.score >= 70 ? "strong" : s.score >= 40 ? "better" : "exposed");
    for (const e of edges) assert.equal(edgeState(e, s.open, null), !s.open.length ? "done" : s.open.some((r) => r.join().includes(e.join())) ? "open" : "idle");
  }
});
test("states follow the controls", () => {
  const api = new Set<NodeId>(["api"]), open = openRoutes(api);
  assert.equal(nodeState("api", api, open), "safe"); assert.equal(nodeState("web", api, open), "cut"); assert.equal(nodeState("ci", api, open), "risk"); assert.equal(nodeState("net", api, open), "source");
  assert.equal(edgeState(["net", "ci"], open, "ci"), "active"); assert.equal(edgeState(["net", "web"], open, "ci"), "idle");
});
test("following the hints wins in two moves", () => {
  const applied = new Set<NodeId>(); let moves = 0;
  for (let n = bestNext(applied); n; n = bestNext(applied)) { applied.add(n); moves++; }
  assert.equal(moves, 2); assert.equal(summary(applied).score, 100);
});
test("curves start and end on their components", () => {
  for (const [a, b] of edges) for (const tall of [true, false]) {
    const k = tall ? "tall" : "wide";
    assert.deepEqual(pointOn(a, b, 0, tall), [...nodes[a][k]]); assert.deepEqual(pointOn(a, b, 1, tall), [...nodes[b][k]]);
  }
});
