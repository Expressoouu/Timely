"use client";

import { BarChart3, Moon, Settings, Sun, Timer } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { swipeStep } from "@/lib/swipe";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const tabs = [
  { href: "/", label: "Track", Icon: Timer },
  { href: "/stats", label: "Stats", Icon: BarChart3 },
  { href: "/settings", label: "Settings", Icon: Settings },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  // the home page has two columns on desktop
  const width = cn("max-w-xl", path === "/" && "lg:max-w-5xl");
  const { resolvedTheme, setTheme } = useTheme();

  // Slide direction for the page-change animation follows tab order (>0 = came from the right).
  const idx = tabs.findIndex((t) => t.href === path);
  const [nav, setNav] = useState({ idx, dir: 0 });
  if (nav.idx !== idx) setNav({ idx, dir: Math.sign(idx - nav.idx) });

  // Swipe left/right anywhere on the page to move between tabs (not when starting on a form field, so text selection still works).
  const router = useRouter();
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const onField = (e.target as HTMLElement).closest("input, select, textarea");
    touch.current = e.touches.length === 1 && !onField ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const t0 = touch.current;
    touch.current = null;
    if (!t0) return;
    const step = swipeStep(e.changedTouches[0].clientX - t0.x, e.changedTouches[0].clientY - t0.y);
    const next = tabs[tabs.findIndex((t) => t.href === path) + step];
    if (step && next) router.push(next.href);
  };

  return (
    // flex-1 main below, so the whole screen is swipeable, not just the content.
    <div className="flex min-h-dvh touch-pan-y flex-col" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <header className="sticky top-0 z-10 border-b bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className={cn("mx-auto flex items-center justify-between gap-2 p-2", width)}>
          <span className="min-w-0 truncate px-2 font-semibold">Timely</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            <Sun className="hidden size-4 dark:block" />
            <Moon className="size-4 dark:hidden" />
          </Button>
        </div>
      </header>
      <main className={cn("mx-auto w-full flex-1 p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))]", width)}>
        {/* Remounting on tab change replays the slide-in, like WorkoutLog's day swipe. */}
        <div
          key={path}
          className={cn(
            "animate-in space-y-6 fade-in duration-200 motion-reduce:animate-none",
            nav.dir > 0 && "slide-in-from-right-8",
            nav.dir < 0 && "slide-in-from-left-8",
          )}
        >
          {children}
        </div>
      </main>
      {/* Same bar as WorkoutLog: equal-width tabs, 10px uppercase labels, accent bar on the current tab. */}
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t bg-background/80 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-xl grid-cols-3">
          {tabs.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-1 py-2.5 text-[10px] tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground",
                path === href && "text-primary before:absolute before:inset-x-6 before:top-0 before:h-0.5 before:bg-primary",
              )}
            >
              <Icon className="size-5" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
