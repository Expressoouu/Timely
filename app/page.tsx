"use client";

import { Play, Square } from "lucide-react";
import { toast } from "sonner";
import { HomeStats } from "@/components/home-stats";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { startTimer, stopTimers } from "@/lib/db";
import { useEntries, useNow, usePresets } from "@/lib/hooks";
import { duration, runningTree, segments } from "@/lib/time";

export default function TrackPage() {
  const entries = useEntries();
  const now = useNow();
  const presets = usePresets();
  if (!entries) return null;

  // Outermost first; each one was started inside the one before it.
  const running = entries.filter((e) => e.end === undefined).sort((a, b) => a.start - b.start);
  const inner = running.at(-1);
  const segs = segments(entries, 0, Infinity, now);
  const own = (id: string) => segs.reduce((n, s) => (s.entry.id === id ? n + s.end - s.start : n), 0);

  async function start(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const name = String(new FormData(f).get("name")).trim();
    if (!name) return toast.error("Name the timer");
    f.reset();
    await startTimer(name, inner?.id);
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-6">
        <form onSubmit={start} className="flex gap-2">
          <Input name="name" aria-label="Timer name" placeholder={inner ? `Inside ${inner.name}…` : "What are you doing?"} autoComplete="off" />
          <Button type="submit" className="shrink-0">
            {inner ? "Start inside" : "Start"}
          </Button>
        </form>

        <div className="space-y-2">
          {running.map((e, depth) => (
            // indent stops growing after 6 levels so deep stacks still fit a phone
            <Card key={e.id} size="sm" style={{ marginLeft: `${Math.min(depth, 6) * 0.75}rem` }} className={e === inner ? "ring-primary" : ""}>
              <CardContent className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate">{e.name}</div>
                  <div className="text-lg font-semibold tabular-nums">{duration(now - e.start)}</div>
                  {entries.some((c) => c.parentId === e.id) && <div className="truncate text-xs text-muted-foreground">own {duration(own(e.id))}</div>}
                </div>
                <Button variant="outline" size="icon" className="shrink-0" aria-label={`Stop ${e.name}`} onClick={() => stopTimers(runningTree(entries, e.id))}>
                  <Square />
                </Button>
              </CardContent>
            </Card>
          ))}
          {!running.length && <p className="text-center text-sm text-muted-foreground">No timer running.</p>}
        </div>

        {!!presets?.length && (
          <div className="grid grid-cols-2 gap-3">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Start ${p.name}`}
                disabled={inner?.name === p.name} // a double tap would nest it inside itself
                onClick={() => startTimer(p.name, inner?.id)}
                className="min-w-0 rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
              >
                <Card size="sm">
                  <CardContent className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate">{p.name}</span>
                    <Play className="size-4 shrink-0 text-primary" />
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        )}
      </div>
      <HomeStats entries={entries} categories={presets?.map((p) => p.name) ?? []} now={now} />
    </div>
  );
}
