"use client";

import { useSyncExternalStore } from "react";
import { DayChart } from "@/components/day-chart";
import { WeekChart } from "@/components/week-chart";
import { segments, type Entry } from "@/lib/time";

const DESKTOP = "(min-width: 64rem)"; // Tailwind's lg

const subscribe = (onChange: () => void) => {
  const query = matchMedia(DESKTOP);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Charts beside the timers on wide screens. Not rendered at all on phones: hidden charts can't measure themselves. */
export function HomeStats({ entries, categories, now }: { entries: Entry[]; categories: string[]; now: number }) {
  const desktop = useSyncExternalStore(subscribe, () => matchMedia(DESKTOP).matches, () => false);
  if (!desktop) return null;

  const d = new Date(now);
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();

  return (
    <aside className="min-w-0 space-y-6">
      <WeekChart key={day.getTime()} entries={entries} categories={categories} day={day} now={now} />
      <DayChart entries={entries} segs={segments(entries, day.getTime(), next, now)} categories={categories} dayLength={next - day.getTime()} elapsed={now - day.getTime()} />
    </aside>
  );
}
