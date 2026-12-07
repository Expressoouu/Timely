import assert from "node:assert/strict";
import { test } from "node:test";
import { duration, runningTree, segments, totals, type Entry } from "./time.ts";

const e = (id: string, start: number, end?: number, parentId?: string): Entry => ({ id, name: id, start, end, parentId });

test("three levels with two siblings: each moment counts once, for the innermost timer", () => {
  const all = [e("a", 0, 100), e("b", 10, 50, "a"), e("c", 20, 30, "b"), e("d", 60, 80, "a")];
  const segs = segments(all, 0, 1000, 1000);
  assert.deepEqual(segs.map((s) => [s.entry.id, s.start, s.end]), [
    ["a", 0, 10], ["b", 10, 20], ["c", 20, 30], ["b", 30, 50], ["a", 50, 60], ["d", 60, 80], ["a", 80, 100],
  ]);
  assert.deepEqual(totals(all, segs).map((t) => [t.path.join("/"), t.own, t.total]), [
    ["a", 40, 100], ["a/b", 30, 40], ["a/b/c", 10, 10], ["a/d", 20, 20],
  ]);
});

test("running timers count up to now, and the window clips them", () => {
  const all = [e("a", 0), e("b", 40, undefined, "a")];
  assert.deepEqual(segments(all, 30, 1000, 70).map((s) => [s.entry.id, s.start, s.end]), [["a", 30, 40], ["b", 40, 70]]);
});

test("overlapping siblings are not double counted", () => {
  const segs = segments([e("a", 0, 100), e("b", 0, 60, "a"), e("c", 40, 100, "a")], 0, 100, 100);
  assert.equal(segs.reduce((n, s) => n + s.end - s.start, 0), 100);
});

test("stopping a parent takes its running descendants, not finished ones", () => {
  const all = [e("a", 0), e("old", 1, 2, "a"), e("b", 3, undefined, "a"), e("c", 4, undefined, "b")];
  assert.deepEqual(runningTree(all, "a"), ["a", "b", "c"]);
  assert.deepEqual(runningTree(all, "c"), ["c"]);
});

test("duration", () => assert.equal(duration(3_723_000), "1:02:03"));
