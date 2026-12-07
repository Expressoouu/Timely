"use client";

import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { byCategory, duration, type Entry, type Segment } from "@/lib/time";

const COLORS = 8; // --cat-1..8 in globals.css

type Props = { entries: Entry[]; segs: Segment[]; categories: string[]; dayLength: number; elapsed: number };

/** One day split into predefined timers, other, untracked and not-yet-happened. Same order and colours for every day. */
export function daySlices(entries: Entry[], segs: Segment[], categories: string[], dayLength: number, elapsed: number) {
  const names = [...new Set(categories)].slice(0, COLORS);
  const time = byCategory(entries, segs, names);
  const tracked = [...time.values()].reduce((a, b) => a + b, 0);
  const slices = [
    ...names.map((name, i) => ({ name, value: time.get(name) ?? 0, fill: `var(--cat-${i + 1})` })),
    { name: "Other", value: time.get(null) ?? 0, fill: "var(--muted-foreground)" },
    { name: "Untracked", value: Math.max(elapsed - tracked, 0), fill: "color-mix(in oklab, var(--muted-foreground) 35%, var(--card))" },
    { name: "Still ahead", value: Math.max(dayLength - elapsed, 0), fill: "var(--muted)" },
  ];
  return { slices, tracked };
}

/** The whole day as a ring. */
export function DayChart({ entries, segs, categories, dayLength, elapsed }: Props) {
  const day = daySlices(entries, segs, categories, dayLength, elapsed);
  const { tracked } = day;
  const slices = day.slices.filter((s) => s.value >= 1000);
  const percent = (ms: number) => `${((ms / dayLength) * 100).toFixed(1)}%`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your day</CardTitle>
        <CardDescription>
          Out of {Math.round(dayLength / 3_600_000)} hours.{!categories.length && " Add predefined timers in Settings to see categories."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative h-56">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 224 }}>
            <PieChart>
              <Pie data={slices} dataKey="value" nameKey="name" innerRadius="72%" outerRadius="100%" startAngle={90} endAngle={-270} stroke="var(--card)" strokeWidth={2} cornerRadius={4} isAnimationActive={false} />
              <Tooltip
                wrapperStyle={{ zIndex: 1 }}
                content={({ active, payload }) =>
                  active && payload?.[0] ? (
                    <div className="rounded-lg border bg-popover px-2.5 py-1.5 text-xs shadow-md">
                      <div>{payload[0].name}</div>
                      <div className="tabular-nums text-muted-foreground">
                        {duration(Number(payload[0].value))} · {percent(Number(payload[0].value))}
                      </div>
                    </div>
                  ) : null
                }
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold">{duration(tracked)}</span>
            <span className="text-xs text-muted-foreground">tracked</span>
          </div>
        </div>
        <ul className="space-y-1.5 text-sm">
          {slices.map((s, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full border" style={{ background: s.fill }} />
              <span className="min-w-0 flex-1 truncate">{s.name}</span>
              <span className="shrink-0 tabular-nums">{duration(s.value)}</span>
              <span className="w-14 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{percent(s.value)}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
