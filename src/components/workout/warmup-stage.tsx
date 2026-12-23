"use client";

import { useEffect, useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import { BodyMap } from "@/components/body-map";
import { Button } from "@/components/ui/button";
import { fmtClock } from "@/components/workout/rest-panel";
import { playChime, primeAudio, vibrate } from "@/lib/audio";
import type { Drill } from "@/lib/warmup";

function DrillTimer({ secs }: { secs: number }) {
  const [end, setEnd] = useState<number | null>(null);
  const [left, setLeft] = useState(secs);
  useEffect(() => {
    if (end == null) return;
    const id = setInterval(() => {
      const l = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        setEnd(null);
        playChime(1);
        vibrate(300);
      }
    }, 200);
    return () => clearInterval(id);
  }, [end]);
  const toggle = () => {
    primeAudio();
    if (end != null) return setEnd(null);
    const from = left || secs;
    setLeft(from);
    setEnd(Date.now() + from * 1000);
  };
  return (
    <div className="flex items-center gap-4">
      <span className="num text-7xl leading-none 2xl:text-9xl" role="timer">
        {fmtClock(left)}
      </span>
      <Button type="button" variant="secondary" size="touch" onClick={toggle}>
        {end != null ? <Pause className="size-5" strokeWidth={1.75} /> : <Play className="size-5" strokeWidth={1.75} />}
        {end != null ? "Pause" : left === 0 ? "Again" : left < secs ? "Resume" : "Start timer"}
      </Button>
    </div>
  );
}

/** One drill at a time: what to do, how many, and where you should feel it. */
export function WarmupStage({ drill, load }: { drill: Drill; load: Record<string, number> }) {
  const lit = drill.shapes.length ? Object.fromEntries(drill.shapes.map((s) => [s, 1])) : load;
  return (
    <div className="flex flex-col gap-6 lg:min-h-0 lg:min-w-0 xl:flex-1 xl:flex-row xl:gap-10">
      <div className="card flex h-60 min-w-0 items-center justify-center p-5 xl:order-2 xl:h-auto xl:min-h-72 xl:flex-[1.2] xl:p-10">
        <BodyMap load={lit} label={`Where you feel ${drill.name}`} className="h-full w-full min-w-0 gap-[6%] [&>svg]:min-w-0" />
      </div>
      <div key={drill.name} className="rise flex min-w-0 flex-col xl:flex-1 xl:justify-center">
        <h2 className="display text-4xl lg:text-6xl">{drill.name}</h2>
        <div className="mt-4 lg:mt-8">
          {drill.secs ? <DrillTimer secs={drill.secs} /> : <p className="num text-7xl leading-none 2xl:text-9xl">{drill.amount}</p>}
          <p className="mt-2 text-lg">{drill.unit}</p>
        </div>
        <p className="mt-4 max-w-md text-muted-foreground lg:mt-8 lg:text-lg">{drill.cue}</p>
      </div>
    </div>
  );
}

export function WarmupList({ drills, at, done, onPick }: { drills: Drill[]; at: number; done: ReadonlySet<number>; onPick: (i: number) => void }) {
  return (
    <ol className="space-y-1">
      {drills.map((d, i) => (
        <li key={d.name}>
          <button
            type="button"
            aria-current={i === at ? "step" : undefined}
            onClick={() => onPick(i)}
            className={`flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted ${i === at ? "bg-muted" : ""}`}
          >
            <span className={`grid size-6 shrink-0 place-items-center rounded-full ${done.has(i) ? "bg-volt" : "border border-input"}`}>
              {done.has(i) && <Check className="size-3.5" strokeWidth={2.5} aria-label="Done" />}
            </span>
            <span className="min-w-0 flex-1 truncate font-medium">{d.name}</span>
            <span className="num shrink-0 text-lg text-muted-foreground">{d.amount}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
