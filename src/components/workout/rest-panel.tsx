"use client";

import { useEffect, useRef, useState } from "react";
import { playChime, vibrate } from "@/lib/audio";

export type Rest = { end: number; total: number; label: string };

export const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Counts down to a fixed end time, so it stays right after the phone was locked. */
export function RestPanel({
  rest,
  onChange,
  onClose,
}: {
  rest: Rest;
  onChange: (r: Rest) => void;
  onClose: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((rest.end - now) / 1000));
  const over = left === 0;
  const label = useRef(rest.label);
  useEffect(() => {
    label.current = rest.label;
  }, [rest.label]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  // Rings every 3 seconds until you continue.
  useEffect(() => {
    if (!over) return;
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden)
        new Notification("Rest is over", { body: label.current, tag: "rest" });
    } catch {
      /* not supported on this device */
    }
    const ring = () => {
      playChime(2);
      vibrate([400, 150, 400, 150, 600]);
    };
    ring();
    const id = setInterval(ring, 3000);
    return () => clearInterval(id);
  }, [over]);

  const add = (sec: number) =>
    onChange({
      ...rest,
      end: Math.max(Date.now(), Math.max(rest.end, Date.now()) + sec * 1000),
      total: Math.max(1, rest.total + sec),
    });

  const btn = `num h-12 rounded-lg px-4 text-lg transition-colors ${over ? "bg-black/10 hover:bg-black/20" : "bg-muted hover:bg-secondary"}`;
  return (
    <section
      aria-label="Rest timer"
      className={`relative overflow-hidden border-t pb-[env(safe-area-inset-bottom)] ${over ? "bg-volt" : "bg-card"}`}
    >
      <div className="absolute inset-x-0 top-0 h-1">
        <div
          className="h-full origin-left bg-volt transition-transform duration-300 ease-linear"
          style={{ transform: `scaleX(${over ? 1 : Math.min(1, left / rest.total)})` }}
        />
      </div>
      <div className="mx-auto max-w-5xl px-5 pt-5 pb-4">
        <div className="flex items-end gap-4">
          <p role="timer" className="num text-7xl leading-[0.85]">
            {fmtClock(left)}
          </p>
          <div className="min-w-0 flex-1 pb-0.5">
            <p className="text-sm font-medium">{over ? "Rest is over" : "Rest"}</p>
            <p className="truncate text-sm text-muted-foreground">{rest.label}</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => add(-15)} disabled={over} aria-label="15 seconds less" className={`${btn} disabled:opacity-40`}>
            −15
          </button>
          <button type="button" onClick={() => add(15)} aria-label="15 seconds more" className={btn}>
            +15
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`h-12 flex-1 rounded-lg font-semibold ${over ? "bg-ink text-white" : "bg-primary text-primary-foreground"}`}
          >
            {over ? "Start set" : "Skip rest"}
          </button>
        </div>
      </div>
    </section>
  );
}
