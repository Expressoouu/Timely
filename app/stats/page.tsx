"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { DayChart } from "@/components/day-chart";
import { EntryRow } from "@/components/entry-row";
import { WeekChart } from "@/components/week-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEntries, useNow, usePresets } from "@/lib/hooks";
import { duration, pathOf, segments, totals } from "@/lib/time";

const clock = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function StatsPage() {
  const entries = useEntries();
  const now = useNow();
  const presets = usePresets();
  const [back, setBack] = useState(0); // days before today
  if (!entries || !presets) return null;

  const d = new Date(now);
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back);
  const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  // timers running past midnight are split between the two days
  const segs = segments(entries, day.getTime(), next.getTime(), now);
  const byId = new Map(entries.map((e) => [e.id, e]));

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="icon" aria-label="Previous day" onClick={() => setBack(back + 1)}>
          <ChevronLeft />
        </Button>
        <div className="min-w-0 text-center">
          <div className="truncate font-semibold">{day.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" })}</div>
          <div className="text-sm text-muted-foreground tabular-nums">{duration(segs.reduce((n, s) => n + s.end - s.start, 0))} tracked</div>
        </div>
        <Button variant="ghost" size="icon" aria-label="Next day" disabled={back === 0} onClick={() => setBack(back - 1)}>
          <ChevronRight />
        </Button>
      </div>

      <DayChart
        entries={entries}
        segs={segs}
        categories={presets.map((p) => p.name)}
        dayLength={next.getTime() - day.getTime()}
        elapsed={Math.min(now, next.getTime()) - day.getTime()}
      />

      <WeekChart key={day.getTime()} entries={entries} categories={presets.map((p) => p.name)} day={day} now={now} />

      {segs.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">Nothing tracked this day.</p>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Totals</CardTitle>
              <CardDescription>Own time excludes timers started inside.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {totals(entries, segs).map((t) => (
                <div key={JSON.stringify(t.path)} className="flex items-center justify-between gap-2" style={{ paddingLeft: `${Math.min(t.path.length - 1, 6) * 0.75}rem` }}>
                  <span className="min-w-0 truncate">{t.path.at(-1)}</span>
                  <span className="shrink-0 text-right tabular-nums">
                    {duration(t.own)}
                    {t.total !== t.own && <span className="block text-xs text-muted-foreground">{duration(t.total)} total</span>}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {segs.map((s) => (
                <div key={s.start} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate">{s.entry.name}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {clock(s.start)}–{clock(s.end)}
                      {s.entry.parentId && ` · in ${pathOf(s.entry, byId).slice(0, -1).join(" / ")}`}
                    </div>
                  </div>
                  <span className="shrink-0 tabular-nums">{duration(s.end - s.start)}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Entries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {entries
                .filter((e) => e.start < next.getTime() && (e.end ?? now) > day.getTime())
                .sort((a, b) => b.start - a.start)
                .map((e) => (
                  <EntryRow key={e.id} entry={e} entries={entries} />
                ))}
            </CardContent>
          </Card>
        </>
      )}
    </>
  );
}
