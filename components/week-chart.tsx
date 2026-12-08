"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { daySlices } from "@/components/day-chart";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { weekOf } from "@/lib/dates";
import { swipeStep } from "@/lib/swipe";
import { duration, segments, type Entry } from "@/lib/time";

const HOUR = 3_600_000;
const short = (d: Date) => d.toLocaleDateString("en", { day: "numeric", month: "short" });

/** Hours per day for the week of the month containing `day` (see weekOf). Days still to come are left blank. */
export function WeekChart({ entries, categories, day, now }: { entries: Entry[]; categories: string[]; day: Date; now: number }) {
  const [shown, setShown] = useState(day); // browsing weeks here leaves the selected day alone
  const days = weekOf(shown);
  const first = days[0];
  const last = days.at(-1)!;
  const after = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
  const hasNext = after.getTime() <= now;
  const go = (step: number) => {
    if (step < 0) setShown(new Date(first.getFullYear(), first.getMonth(), first.getDate() - 1));
    if (step > 0 && hasNext) setShown(after);
  };
  const touch = useRef<{ x: number; y: number } | null>(null);
  const week = days.map((date) => {
    const from = date.getTime();
    const to = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
    const slices = from > now ? null : daySlices(entries, segments(entries, from, to, now), categories, to - from, Math.min(now, to) - from).slices;
    return { label: date.getDate(), title: short(date), slices: slices?.slice(0, -1) }; // no "Still ahead" line
  });
  // a line for everything that has any time this week
  const series = (week.find((d) => d.slices)?.slices ?? [])
    .map((s, i) => ({ ...s, i }))
    .filter((s) => week.some((d) => (d.slices?.[s.i].value ?? 0) >= 1000));

  return (
    // stopPropagation: a swipe on this card changes the week, not the tab
    <Card
      className="touch-pan-y"
      onTouchStart={(e) => {
        e.stopPropagation();
        touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      }}
      onTouchEnd={(e) => {
        const t = touch.current;
        touch.current = null;
        if (t) go(swipeStep(e.changedTouches[0].clientX - t.x, e.changedTouches[0].clientY - t.y));
      }}
    >
      <CardHeader>
        <CardTitle>Your week</CardTitle>
        <CardDescription>
          {short(first)} – {short(last)}
          {first.getFullYear() !== new Date(now).getFullYear() && ` ${first.getFullYear()}`}, hours per day.
        </CardDescription>
        <CardAction className="flex">
          <Button variant="ghost" size="icon" aria-label="Previous week" onClick={() => go(-1)}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next week" disabled={!hasNext} onClick={() => go(1)}>
            <ChevronRight />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="h-56 text-xs">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 224 }}>
            <LineChart data={week} margin={{ top: 8, right: 16 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} interval={0} tick={{ fill: "var(--muted-foreground)" }} />
              <YAxis width={32} allowDecimals={false} tickLine={false} axisLine={false} unit="h" tick={{ fill: "var(--muted-foreground)" }} />
              {series.map((s) => (
                <Line
                  key={s.i}
                  name={s.name}
                  dataKey={(d: (typeof week)[number]) => (d.slices ? d.slices[s.i].value / HOUR : null)}
                  stroke={s.name === "Untracked" ? "var(--muted-foreground)" : s.fill}
                  strokeDasharray={s.name === "Untracked" ? "4 4" : undefined}
                  strokeWidth={2}
                  dot={{ r: 3, fill: "var(--card)", strokeDasharray: "none" }}
                  isAnimationActive={false}
                />
              ))}
              <Tooltip
                wrapperStyle={{ zIndex: 1 }}
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <div className="space-y-0.5 rounded-lg border bg-popover px-2.5 py-1.5 shadow-md">
                      <div className="font-semibold">{payload[0].payload.title}</div>
                      {payload.map((p) => (
                        <div key={String(p.name)} className="flex items-center gap-2">
                          <span className="h-0.5 w-2.5 shrink-0" style={{ background: p.color }} />
                          <span className="max-w-32 truncate">{p.name}</span>
                          <span className="ml-auto tabular-nums">{duration(Number(p.value) * HOUR)}</span>
                        </div>
                      ))}
                    </div>
                  ) : null
                }
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {series.map((s) => (
            <li key={s.i} className="flex min-w-0 items-center gap-1.5">
              <span className="h-0.5 w-4 shrink-0" style={{ background: s.name === "Untracked" ? "repeating-linear-gradient(90deg, var(--muted-foreground) 0 4px, transparent 4px 6px)" : s.fill }} />
              <span className="truncate">{s.name}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
