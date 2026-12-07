import assert from "node:assert/strict";
import { test } from "node:test";
import { isoDate, weekOf } from "./dates.ts";

test("weeks are fixed blocks of the month", () => {
  const range = (y: number, m: number, d: number) => {
    const w = weekOf(new Date(y, m - 1, d));
    return [isoDate(w[0]), isoDate(w.at(-1)!), w.length];
  };
  assert.deepEqual(range(2026, 12, 7), ["2026-12-01", "2026-12-07", 7]);
  assert.deepEqual(range(2026, 12, 8), ["2026-12-08", "2026-12-14", 7]);
  assert.deepEqual(range(2026, 12, 28), ["2026-12-22", "2026-12-28", 7]);
  assert.deepEqual(range(2026, 12, 31), ["2026-12-29", "2026-12-31", 3]);
  assert.deepEqual(range(2026, 11, 30), ["2026-11-29", "2026-11-30", 2]);
  assert.deepEqual(range(2028, 2, 29), ["2028-02-29", "2028-02-29", 1]);
  assert.deepEqual(range(2027, 2, 28), ["2027-02-22", "2027-02-28", 7]);
});
