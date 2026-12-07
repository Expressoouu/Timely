"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DeleteEntry } from "@/components/delete-entry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isoDate } from "@/lib/dates";
import { setTimes, type Entry } from "@/lib/db";
import { timeError } from "@/lib/time";

const clock = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
// value format of <input type="datetime-local">, in local time
const local = (ms?: number) => (ms === undefined ? "" : `${isoDate(new Date(ms))}T${new Date(ms).toTimeString().slice(0, 8)}`);

export function EntryRow({ entry, entries }: { entry: Entry; entries: Entry[] }) {
  const [editing, setEditing] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = new FormData(e.currentTarget);
    // an untouched field keeps its exact value, milliseconds included
    const read = (field: "start" | "end", old?: number) => {
      const s = String(v.get(field));
      return s === local(old) ? old : new Date(s).getTime();
    };
    const start = read("start", entry.start)!;
    const end = read("end", entry.end);
    const error = timeError(entries, entry, start, end, Date.now());
    if (error) return toast.error(error);
    await setTimes(entry.id, start, end);
    setEditing(false);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate">{entry.name}</div>
          <div className="truncate text-xs text-muted-foreground">
            {clock(entry.start)}–{entry.end === undefined ? "running" : clock(entry.end)}
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="icon" aria-label={`Edit ${entry.name}`} aria-expanded={editing} onClick={() => setEditing(!editing)}>
            <Pencil />
          </Button>
          <DeleteEntry entry={entry} />
        </div>
      </div>
      {editing && (
        <form onSubmit={save} className="space-y-2">
          {(["start", "end"] as const).map((field) => (
            <label key={field} className="block text-xs text-muted-foreground">
              {field === "start" ? "Start" : entry.end === undefined ? "End (empty keeps it running)" : "End"}
              <Input name={field} type="datetime-local" step={1} className="min-w-0 appearance-none text-foreground" defaultValue={local(entry[field])} />
            </label>
          ))}
          <div className="flex gap-2">
            <Button type="submit" className="min-w-0 flex-1">
              Save
            </Button>
            <Button type="button" variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
