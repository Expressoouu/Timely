"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { db } from "./db";

// shortcut: loads every entry, query by start time once history gets large.
export const useEntries = () => useLiveQuery(() => db.entries.toArray());

export const usePresets = () => useLiveQuery(async () => (await db.presets.toArray()).sort((a, b) => a.name.localeCompare(b.name)));

/** Current time, refreshed every second. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}
