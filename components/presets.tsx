"use client";

import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db, newId } from "@/lib/db";
import { usePresets } from "@/lib/hooks";

export function Presets() {
  const presets = usePresets();
  if (!presets) return null;

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const name = String(new FormData(f).get("name")).trim();
    if (!name) return toast.error("Name the timer");
    if (presets!.some((p) => p.name === name)) return toast.error("Already added");
    f.reset();
    await db.presets.add({ id: newId(), name });
  }

  return (
    <div className="space-y-2">
      {presets.map((p) => (
        <div key={p.id} className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate">{p.name}</span>
          <Button variant="ghost" size="icon" className="shrink-0" aria-label={`Remove ${p.name}`} onClick={() => db.presets.delete(p.id)}>
            <Trash2 />
          </Button>
        </div>
      ))}
      <form onSubmit={add} className="flex gap-2">
        <Input name="name" aria-label="Predefined timer name" placeholder="e.g. Deep work" autoComplete="off" />
        <Button type="submit" className="shrink-0">
          Add
        </Button>
      </form>
    </div>
  );
}
