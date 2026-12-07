import Dexie, { type EntityTable } from "dexie";
import dexieCloud from "dexie-cloud-addon";
import type { Entry } from "./time.ts";

// Ids are random strings: Dexie Cloud can't sync auto-increment numbers. Use newId() on every insert.
export const newId = () => crypto.randomUUID();
export type { Entry } from "./time.ts";
export type Setting = { key: string; value: string };
// A predefined timer name, shown as a card on the Track page.
export type Preset = { id: string; name: string };

export const db = new Dexie("timely", { addons: [dexieCloud] }) as Dexie & {
  settings: EntityTable<Setting, "key">;
  entries: EntityTable<Entry, "id">;
  presets: EntityTable<Preset, "id">;
};

db.version(1).stores({ settings: "key" });
db.version(2).stores({ entries: "id" });
db.version(3).stores({ presets: "id" });

// Without a URL the app stays local-only. requireAuth false: works signed out, syncs once signed in.
const cloudUrl = process.env.NEXT_PUBLIC_DEXIE_CLOUD_URL;
if (cloudUrl) db.cloud.configure({ databaseUrl: cloudUrl, requireAuth: false });

export const setTimes = (id: string, start: number, end?: number) => db.entries.update(id, { start, ...(end !== undefined && { end }) });

export const startTimer = (name: string, parentId?: string) => db.entries.add({ id: newId(), name, parentId, start: Date.now() });

export const stopTimers = (ids: string[]) => {
  const end = Date.now();
  return db.entries.bulkUpdate(ids.map((key) => ({ key, changes: { end } })));
};

// Timers started inside the deleted one move up a level, so their time survives.
export const deleteEntry = (id: string) =>
  db.transaction("rw", db.entries, async () => {
    const entry = await db.entries.get(id);
    if (!entry) return;
    await db.entries.filter((e) => e.parentId === id).modify({ parentId: entry.parentId });
    await db.entries.delete(id);
  });
