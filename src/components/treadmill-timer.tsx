"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState, useTransition } from "react";
import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { finishTreadmill, logTreadmill, startTreadmill } from "@/lib/actions";
import { playChime, primeAudio, vibrate } from "@/lib/audio";
import { parseNum } from "@/lib/progression";
import { DAY_NAMES } from "@/lib/schedule";

type Plan = { incline: number; speed: number; minutes: number };
type Recent = Plan & { dateISO: string; distanceKm: number | null; finished: boolean };
/** end: running until this time. left: paused with this many seconds to go. */
type Clock = { id: string; total: number; end: number | null; left: number };

const KEY = "treadmill-clock";
const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const shift = (iso: string, days: number) => {
  const d = parse(iso);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const pos = (v: string, fallback: number) => {
  const n = parseNum(v);
  return n != null && n > 0 ? n : fallback;
};

export function TreadmillTimer({
  suggestion,
  recent,
  todayISO,
}: {
  suggestion: Plan & { note: string };
  recent: Recent[];
  todayISO: string;
}) {
  const formFor = (iso: string) => {
    const e = recent.find((r) => r.dateISO === iso);
    const base = e ?? suggestion;
    return {
      incline: String(base.incline),
      speed: String(base.speed),
      minutes: String(base.minutes),
      distance: e?.distanceKm != null ? String(e.distanceKm) : "",
    };
  };
  const [dateISO, setDateISO] = useState(todayISO);
  const [form, setForm] = useState(() => formFor(todayISO));
  const [pending, start] = useTransition();
  const [clock, setClockState] = useState<Clock | null>(null);
  const [now, setNow] = useState(0);
  const saving = useRef(false);

  const isToday = dateISO === todayISO;
  const entry = recent.find((r) => r.dateISO === dateISO && r.finished);
  const incline = pos(form.incline, suggestion.incline);
  const speed = pos(form.speed, suggestion.speed);
  const minutes = pos(form.minutes, suggestion.minutes);
  const running = !!clock?.end;
  const total = clock?.total ?? Math.round(minutes * 60);
  const left = clock ? (clock.end ? Math.max(0, Math.ceil((clock.end - now) / 1000)) : clock.left) : total;
  const elapsed = total - left;

  function setClock(c: Clock | null) {
    setClockState(c);
    setNow(Date.now());
    try {
      if (c) localStorage.setItem(KEY, JSON.stringify(c));
      else localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }

  function kmFor(min: number) {
    return parseNum(form.distance) ?? Math.round(((speed * min) / 60) * 100) / 100;
  }

  function save(work: () => Promise<unknown>, done: string) {
    if (saving.current) return;
    saving.current = true;
    start(async () => {
      try {
        await work();
        setClock(null);
        toast.success(done);
      } catch {
        toast.error("Couldn't save", { description: "Check your connection and try again" });
      } finally {
        saving.current = false;
      }
    });
  }

  function finish(id: string, min: number) {
    const km = kmFor(min);
    save(() => finishTreadmill(id, { minutes: min, distanceKm: km }), `Saved ${min} min, ${km} km`);
  }

  // Carry on after a reload.
  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(KEY) ?? "null") as Clock | null;
      if (!c) return;
      if (c.end && Date.now() - c.end > 6 * 3600_000) localStorage.removeItem(KEY);
      else {
        setClockState(c);
        setNow(Date.now());
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);

  const over = running && left === 0;
  useEffect(() => {
    if (!over || !clock) return;
    playChime(3);
    vibrate([300, 120, 300, 120, 300]);
    setClock({ ...clock, end: null, left: 0 });
    finish(clock.id, Math.round(clock.total / 60));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  function toggle() {
    primeAudio();
    if (clock) {
      setClock(clock.end ? { ...clock, end: null, left } : { ...clock, end: Date.now() + clock.left * 1000 });
      return;
    }
    start(async () => {
      try {
        const id = await startTreadmill({ incline, speed, minutes });
        setClock({ id, total, end: Date.now() + total * 1000, left: total });
      } catch {
        toast.error("Couldn't start", { description: "Check your connection and try again" });
      }
    });
  }

  const strip = Array.from({ length: 7 }, (_, i) => shift(todayISO, i - 6));
  const pickDate = (iso: string) => {
    setDateISO(iso);
    setForm(formFor(iso));
  };
  const field = (k: "minutes" | "incline" | "speed" | "distance", label: string, placeholder?: string) => (
    <label key={k} className="min-w-0">
      <span className="eyebrow">{label}</span>
      <Input
        inputMode="decimal"
        value={form[k]}
        disabled={!!clock && k !== "distance"}
        placeholder={placeholder}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value.replace(/[^\d.,]/g, "") }))}
        className="num mt-1.5 h-14 rounded-xl text-center text-2xl md:text-2xl"
      />
    </label>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="grid grid-cols-7 gap-1.5 lg:col-span-2" role="group" aria-label="Date">
        {strip.map((iso) => {
          const d = parse(iso);
          const did = recent.some((r) => r.dateISO === iso && r.finished);
          return (
            <button
              key={iso}
              type="button"
              disabled={!!clock}
              aria-pressed={iso === dateISO}
              aria-label={`${fmt.format(d)}${did ? ", done" : ""}`}
              onClick={() => pickDate(iso)}
              className={`flex flex-col items-center gap-1 rounded-xl py-2.5 transition-colors ${iso === dateISO ? "card" : "hover:bg-muted"}`}
            >
              <span className="text-xs text-muted-foreground">{DAY_NAMES[(d.getDay() + 6) % 7].slice(0, 3)}</span>
              <span className="num text-lg leading-none">{d.getDate()}</span>
              <span className="grid size-4 place-items-center rounded-full">
                {did && <Check className="size-4" strokeWidth={2.5} />}
              </span>
            </button>
          );
        })}
      </div>

        {isToday && (
          <section data-cat="CARDIO" className="panel flex flex-col justify-center p-6 sm:p-10 lg:min-h-[32rem]">
            <p role="timer" className="num text-center text-[7rem] leading-none sm:text-[11rem] 2xl:text-[16rem]">
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-foreground/10">
              <div className="h-full origin-left bg-volt" style={{ transform: `scaleX(${total ? elapsed / total : 0})` }} />
            </div>
            <p className="mt-3 text-center font-medium">
              {clock ? `About ${((speed * elapsed) / 3600).toFixed(2)} km so far` : `About ${((speed * minutes) / 60).toFixed(2)} km`}
            </p>
            <div className="mt-5 flex gap-2">
              {clock && !running && (
                <Button
                  type="button"
                  onClick={() => setClock(null)}
                  aria-label="Reset the timer"
                  variant="secondary" className="h-14 w-14 shrink-0"
                >
                  <RotateCcw className="size-5" strokeWidth={1.75} />
                </Button>
              )}
              {left > 0 && (
                <Button type="button" onClick={toggle} disabled={pending} variant="volt" size="action" className="flex-1">
                  {running ? <Pause className="size-5" strokeWidth={1.75} /> : <Play className="size-5" strokeWidth={1.75} />}
                  {running ? "Pause" : clock ? "Continue" : "Start"}
                </Button>
              )}
              {clock && elapsed > 0 && (
                <Button
                  type="button"
                  disabled={pending}
                  onClick={() => finish(clock.id, Math.max(1, Math.round(elapsed / 60)))}
                  variant="secondary" size="action" className="flex-1"
                >
                  Finish and save
                </Button>
              )}
            </div>
          </section>
        )}

      <section className="card p-5 sm:p-6">
        <h2 className="display mb-4 text-3xl">{clock ? "This walk" : "Settings"}</h2>
        <div className="grid grid-cols-2 gap-3">
          {field("minutes", "Minutes")}
          {field("incline", "Incline")}
          {field("speed", "km/h")}
          {field("distance", "Distance, km", ((speed * minutes) / 60).toFixed(2))}
        </div>
        {!clock && (
          <Button
            type="button"
            disabled={pending}
            onClick={() =>
              save(
                () => logTreadmill({ dateISO, incline, speed, minutes, distanceKm: kmFor(minutes) }),
                `Saved ${minutes} min, ${kmFor(minutes)} km`,
              )
            }
            variant="secondary" size="touch" className="mt-4 w-full"
          >
            {isToday ? "Save without the timer" : `Save for ${fmt.format(parse(dateISO))}`}
          </Button>
        )}
        {entry && (
          <p className="mt-3 text-sm text-muted-foreground">
            Logged: {entry.minutes} min, incline {entry.incline}, {entry.speed} km/h
            {entry.distanceKm ? `, ${entry.distanceKm} km` : ""}. Saving again replaces it.
          </p>
        )}
      </section>
    </div>
  );
}
