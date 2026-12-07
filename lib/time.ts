// A timer. Times are epoch ms; no `end` means it is still running. `parentId` is the timer it was started inside.
export type Entry = { id: string; name: string; parentId?: string; start: number; end?: number };
export type Segment = { entry: Entry; start: number; end: number };

/** Names from the outermost timer down to this one. */
export function pathOf(entry: Entry, byId: Map<string, Entry>) {
  const path: string[] = [];
  const seen = new Set<string>(); // imported data could contain a parent loop
  for (let e: Entry | undefined = entry; e && !seen.has(e.id); e = byId.get(e.parentId ?? "")) {
    seen.add(e.id);
    path.unshift(e.name);
  }
  return path;
}

/**
 * Cuts [from, to) into pieces, each owned by the innermost timer running then, so no moment counts twice.
 * A parent's own time is therefore its duration minus its children's.
 */
export function segments(entries: Entry[], from: number, to: number, now: number): Segment[] {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const spans = entries
    .map((entry) => ({ entry, depth: pathOf(entry, byId).length, start: Math.max(entry.start, from), end: Math.min(entry.end ?? now, to) }))
    .filter((s) => s.end > s.start)
    // deepest first; same depth (two devices synced) goes to the later start
    .sort((a, b) => b.depth - a.depth || b.entry.start - a.entry.start);
  const cuts = [...new Set(spans.flatMap((s) => [s.start, s.end]))].sort((a, b) => a - b);
  const out: Segment[] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [start, end] = [cuts[i], cuts[i + 1]];
    const owner = spans.find((s) => s.start <= start && s.end >= end)?.entry;
    if (!owner) continue;
    const last = out.at(-1);
    if (last && last.entry.id === owner.id && last.end === start) last.end = end;
    else out.push({ entry: owner, start, end });
  }
  return out;
}

export type Total = { path: string[]; own: number; total: number };

/** Time per timer path (same names at the same place are added up), parents listed before their children. */
export function totals(entries: Entry[], segs: Segment[]): Total[] {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const rows = new Map<string, Total>();
  for (const s of segs) {
    const path = pathOf(s.entry, byId);
    for (let n = 1; n <= path.length; n++) {
      const key = JSON.stringify(path.slice(0, n));
      const row = rows.get(key) ?? { path: path.slice(0, n), own: 0, total: 0 };
      row.total += s.end - s.start;
      if (n === path.length) row.own += s.end - s.start;
      rows.set(key, row);
    }
  }
  // sorting by path keeps every subtree together
  return [...rows.values()].sort((a, b) => {
    const i = a.path.findIndex((name, k) => name !== b.path[k]);
    return i < 0 ? a.path.length - b.path.length : (a.path[i] ?? "").localeCompare(b.path[i] ?? "");
  });
}

/** Ids to end when stopping `id`: itself and everything still running inside it. */
export function runningTree(entries: Entry[], id: string) {
  const ids = [id];
  for (const parent of ids) ids.push(...entries.filter((e) => e.end === undefined && e.parentId === parent && !ids.includes(e.id)).map((e) => e.id));
  return ids;
}

export function duration(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** Why `entry` can't have these times, or null if it can. `end` undefined means still running. */
export function timeError(entries: Entry[], entry: Entry, start: number, end: number | undefined, now: number) {
  const sec = (ms: number) => Math.floor(ms / 1000); // the inputs only go down to seconds
  const from = sec(start);
  const to = sec(end ?? now);
  if (Number.isNaN(from) || Number.isNaN(to)) return "Enter a valid time";
  if (from > sec(now) || to > sec(now)) return "Times can't be in the future";
  if (end === undefined && entry.end !== undefined) return "Enter an end time";
  if (to < from || (end !== undefined && to === from)) return "End must be after start";
  for (const o of entries) {
    if (o.id === entry.id) continue;
    const [oFrom, oTo] = [sec(o.start), sec(o.end ?? now)];
    if (o.id === entry.parentId) {
      if (from < oFrom || to > oTo || (end === undefined && o.end !== undefined)) return `Must stay within ${o.name}`;
    } else if (o.parentId === entry.id) {
      if (from > oFrom || to < oTo || (end !== undefined && o.end === undefined)) return `Must still cover ${o.name} inside it`;
    } else if (o.parentId === entry.parentId && from < oTo && to > oFrom) return `Overlaps ${o.name}`;
  }
  return null;
}

/**
 * Time per category. A moment counts for the innermost timer in its chain whose name is a category
 * (so "Reply" inside "Deep work" counts as Deep work); the rest is under null.
 */
export function byCategory(entries: Entry[], segs: Segment[], categories: string[]) {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const names = new Set(categories);
  const out = new Map<string | null, number>();
  for (const s of segs) {
    const key = pathOf(s.entry, byId).findLast((n) => names.has(n)) ?? null;
    out.set(key, (out.get(key) ?? 0) + s.end - s.start);
  }
  return out;
}
