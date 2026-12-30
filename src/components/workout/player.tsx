"use client";

import { Button } from "@/components/ui/button";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Check, ChevronLeft, ChevronRight, CloudOff, List, Minus, Plus, Repeat2, Trash2, Trophy, X } from "lucide-react";
import { toast } from "sonner";
import { Barbell } from "@/components/barbell";
import { BodyMap, MuscleTile } from "@/components/body-map";
import { ExerciseVideo } from "@/components/exercise-media";
import { Sheet } from "@/components/sheet";
import { OptionSelect } from "@/components/option-select";
import { Input } from "@/components/ui/input";
import { WarmupList, WarmupStage } from "@/components/workout/warmup-stage";
import { ExercisePicker } from "@/components/workout/exercise-picker";
import { RestPanel, type Rest } from "@/components/workout/rest-panel";
import { useSetQueue } from "@/components/workout/use-set-queue";
import {
  addExercise,
  deleteWorkoutSession,
  finishSession,
  removeExercise,
  setSetCount,
  swapExercise,
} from "@/lib/actions";
import { primeAudio } from "@/lib/audio";
import { PAIRS_COOKIE } from "@/lib/pairs";
import { BAR_COOKIE, BARS, describePlates } from "@/lib/plates";
import { fmtReps } from "@/lib/programs";
import { e1rm, parseNum, type PerfSet } from "@/lib/progression";
import { BETWEEN_EXERCISE_REST } from "@/lib/schedule";
import { MAX_SETS, type Slot } from "@/lib/session-edits";
import { muscleLoad } from "@/lib/muscles";
import { useWide } from "@/lib/use-wide";
import { warmupFor } from "@/lib/warmup";

type Cell = { weight: string; reps: string; done: boolean };

/** Short gap to walk to the next exercise inside a superset. */
const SUPERSET_GAP = 15;
const SECONDARY =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-muted px-4 text-sm font-medium transition-colors hover:bg-secondary disabled:opacity-40";
const ICON_BTN = "grid size-11 shrink-0 place-items-center rounded-lg transition-colors hover:bg-muted";

const keyOf = (exerciseId: string, n: number) => `${exerciseId}:${n}`;
const str = (n: number | null | undefined) => (n == null ? "" : String(n));

function readCell(cells: Record<string, Cell>, slot: Slot, n: number): Cell {
  const own = cells[keyOf(slot.exerciseId, n)];
  if (own) return own;
  const log = slot.logs.find((l) => l.setNumber === n);
  if (log) return { weight: str(log.weightKg), reps: str(log.reps), done: log.done };
  // a set you have not touched follows the weight of the set before it
  const prev = n > 1 ? readCell(cells, slot, n - 1) : null;
  return {
    weight: slot.weighted ? (prev?.weight ?? str(slot.suggestion.weight)) : "",
    reps: str(slot.suggestion.reps),
    done: false,
  };
}

const fmtSet = (slot: Slot, s: { weightKg: number | null; reps: number | null }) =>
  slot.weighted ? `${s.weightKg ?? 0} × ${s.reps ?? 0}` : `${s.reps ?? 0}${slot.timed ? " sec" : ""}`;

function Stepper({
  label,
  value,
  step,
  onChange,
  decimal,
}: {
  label: string;
  value: string;
  step: number;
  onChange: (v: string) => void;
  decimal?: boolean;
}) {
  const bump = (d: number) => onChange(String(Math.max(0, Math.round(((parseNum(value) ?? 0) + d) * 100) / 100)));
  const btn = "grid h-16 w-12 shrink-0 place-items-center transition-colors hover:bg-muted active:bg-secondary";
  return (
    <div className="min-w-0">
      <p className="eyebrow mb-1.5">{label}</p>
      <div className="flex items-center overflow-hidden rounded-xl border border-input bg-card focus-within:border-foreground">
        <button type="button" onClick={() => bump(-step)} aria-label={`${label}: ${step} less`} className={btn}>
          <Minus className="size-5" strokeWidth={1.75} />
        </button>
        <Input
          inputMode={decimal ? "decimal" : "numeric"}
          value={value}
          placeholder="0"
          aria-label={label}
          onFocus={(e) => e.target.select()}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ""))}
          className="num h-16 rounded-none border-0 bg-transparent px-0 text-center text-4xl focus-visible:ring-0 md:text-4xl dark:bg-transparent"
        />
        <button type="button" onClick={() => bump(step)} aria-label={`${label}: ${step} more`} className={btn}>
          <Plus className="size-5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}

function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    const get = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (gone) void lock.release();
      } catch {
        /* battery saver can refuse it */
      }
    };
    void get();
    document.addEventListener("visibilitychange", get);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", get);
      void lock?.release();
    };
  }, [on]);
}

export function WorkoutPlayer({
  sessionId,
  title,
  category,
  startedAt,
  finishedAt,
  initialSlots,
  initialBar,
  initialPairs,
  deload,
  editing = false,
}: {
  sessionId: string;
  title: string;
  category: string;
  startedAt: string;
  finishedAt: string | null;
  initialSlots: Slot[];
  initialBar: number;
  /** Alternate between paired exercises instead of finishing one first. */
  initialPairs: boolean;
  deload: boolean;
  /** Opened from history to correct an old session. */
  editing?: boolean;
}) {
  const router = useRouter();
  const wide = useWide();
  const [slots, setSlots] = useState(initialSlots);
  const [cells, setCells] = useState<Record<string, Cell>>({});
  const queue = useSetQueue(sessionId);
  const [bar, setBar] = useState(initialBar);
  const [pairs, setPairs] = useState(initialPairs);
  const [rest, setRestState] = useState<Rest | null>(null);
  const [sheet, setSheet] = useState<"list" | "swap" | "add" | "remove" | null>(null);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(finishedAt);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [warm, setWarm] = useState<ReadonlySet<number>>(new Set());
  const [drillAt, setDrillAt] = useState(0);
  const warmup = useMemo(() => warmupFor(category), [category]);

  const cell = (slot: Slot, n: number) => readCell(cells, slot, n);
  const doneIn = (slot: Slot) => Array.from({ length: slot.sets }, (_, i) => i + 1).filter((n) => cell(slot, n).done).length;
  const total = slots.reduce((a, s) => a + s.sets, 0);
  const done = slots.reduce((a, s) => a + doneIn(s), 0);

  /** -1 is the warm-up, slots.length is the summary. */
  const [step, setStep] = useState(() => {
    if (editing) return 0;
    const anyDone = initialSlots.some((s) => s.logs.some((l) => l.done));
    if (!anyDone) return -1;
    const i = initialSlots.findIndex((s) => s.logs.filter((l) => l.done).length < s.sets);
    return i < 0 ? initialSlots.length : i;
  });
  const [picked, setPicked] = useState<number | null>(null);
  const slot = slots[step] as Slot | undefined;
  const firstOpen = slot ? Array.from({ length: slot.sets }, (_, i) => i + 1).find((n) => !cell(slot, n).done) : undefined;
  const setNo = slot ? Math.min(picked ?? firstOpen ?? slot.sets, slot.sets) : 1;

  const goTo = useCallback((i: number) => {
    setStep(i);
    setPicked(null);
    document.getElementById("player-scroll")?.scrollTo({ top: 0 });
  }, []);

  const setRest = useCallback(
    (r: Rest | null) => {
      setRestState(r);
      try {
        if (r) localStorage.setItem(`rest:${sessionId}`, JSON.stringify(r));
        else localStorage.removeItem(`rest:${sessionId}`);
      } catch {
        /* ignore */
      }
    },
    [sessionId],
  );

  // Pick up unsaved sets and a running rest timer after a reload.
  const { restore } = queue;
  useEffect(() => {
    const left = restore();
    if (left.length)
      setCells((c) => ({
        ...Object.fromEntries(
          left.map((i) => [keyOf(i.exerciseId, i.setNumber), { weight: str(i.weightKg), reps: str(i.reps), done: i.done }]),
        ),
        ...c,
      }));
    try {
      const r = JSON.parse(localStorage.getItem(`rest:${sessionId}`) ?? "null") as Rest | null;
      if (r && r.end > Date.now()) setRestState(r);
    } catch {
      /* ignore */
    }
  }, [restore, sessionId]);

  const live = !finished && !editing;
  useWakeLock(live);
  useEffect(() => {
    const min = () => setElapsed(Math.floor(((finished ? +new Date(finished) : Date.now()) - +new Date(startedAt)) / 60000));
    min();
    const id = setInterval(min, 15000);
    return () => clearInterval(id);
  }, [finished, startedAt]);
  // a session left open for hours says nothing useful about training time
  const minutes = elapsed != null && elapsed >= 0 && elapsed <= 240 ? elapsed : null;

  const valueOf = (s: Slot, c: Cell) => (s.weighted ? e1rm(parseNum(c.weight) ?? 0, parseNum(c.reps) ?? 0) : (parseNum(c.reps) ?? 0));
  const isRecord = (s: Slot, c: Cell) => c.done && s.best > 0 && valueOf(s, c) > s.best + 0.01;

  function write(s: Slot, n: number, next: Cell) {
    const key = keyOf(s.exerciseId, n);
    const was = cell(s, n);
    setCells((c) => ({ ...c, [key]: next }));
    if (next.done || was.done)
      queue.save({
        sessionId,
        exerciseId: s.exerciseId,
        setNumber: n,
        weightKg: s.weighted ? parseNum(next.weight) : null,
        reps: parseNum(next.reps),
        done: next.done,
      });
  }

  /** Neighbouring exercises that share a superset letter. */
  function pairOf(i: number): number[] {
    const letter = slots[i]?.superset;
    if (!letter) return [i];
    let a = i;
    let b = i;
    while (slots[a - 1]?.superset === letter) a--;
    while (slots[b + 1]?.superset === letter) b++;
    return Array.from({ length: b - a + 1 }, (_, k) => a + k);
  }
  /** What a logged set rotates through: the pair when supersets are on, otherwise just this exercise. */
  const groupOf = (i: number) => (pairs ? pairOf(i) : [i]);

  function logSet() {
    if (!slot) return;
    primeAudio();
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "default")
        void Notification.requestPermission().catch(() => {});
    } catch {
      /* ignore */
    }
    const c = { ...cell(slot, setNo), done: true };
    write(slot, setNo, c);
    setPicked(null);
    if (isRecord(slot, c)) toast.success(`New best on ${slot.name}`);

    const open = (i: number, n: number) => !(i === step && n === setNo) && !cell(slots[i], n).done;
    const group = groupOf(step);
    const inGroup = group
      .flatMap((i) => Array.from({ length: slots[i].sets }, (_, k) => ({ i, n: k + 1 })))
      .filter(({ i, n }) => open(i, n))
      .sort((a, b) => a.n - b.n || a.i - b.i)[0];
    const start = (seconds: number, label: string) =>
      live && setRest({ end: Date.now() + seconds * 1000, total: seconds, label });

    if (inGroup) {
      const next = slots[inGroup.i];
      const sameRound = group.length > 1 && inGroup.n === setNo && inGroup.i > step;
      start(
        sameRound ? SUPERSET_GAP : Math.max(slot.restSeconds, 45),
        `Next: ${group.length > 1 ? `${next.name}, ` : ""}set ${inGroup.n} of ${next.sets}`,
      );
      if (inGroup.i !== step) goTo(inGroup.i);
      return;
    }
    const order = [...slots.keys()].filter((i) => !group.includes(i));
    const hasOpen = (i: number) => Array.from({ length: slots[i].sets }, (_, k) => k + 1).some((n) => open(i, n));
    const next = order.find((i) => i > step && hasOpen(i)) ?? order.find(hasOpen);
    if (next == null) {
      setRest(null);
      goTo(slots.length);
      return;
    }
    start(Math.max(slot.restSeconds, BETWEEN_EXERCISE_REST), `Next: ${slots[next].name}`);
    goTo(next);
  }

  /** Run a change to the exercise list on the server and show what comes back. */
  async function edit(change: () => Promise<Slot[]>, failed: string): Promise<Slot[] | null> {
    setBusy(true);
    try {
      if (!(await queue.flush())) throw new Error("offline");
      const next = await change();
      setSlots(next);
      setPicked(null);
      setStep((s) => Math.min(s, next.length));
      return next;
    } catch {
      toast.error(failed, { description: "Check your connection and try again" });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function pickSwap(name: string, always: boolean) {
    if (!slot) return false;
    const from = slot.name;
    const next = await edit(() => swapExercise(sessionId, slot.id, name, always), `Couldn't swap to ${name}`);
    if (next) {
      setRest(null);
      toast.success(`${from} swapped for ${name}`);
    }
    return !!next;
  }

  async function pickAdd(name: string) {
    const next = await edit(() => addExercise(sessionId, name), `Couldn't add ${name}`);
    if (next) {
      const i = next.findIndex((s) => s.name === name);
      if (i >= 0) goTo(i);
      setSheet(null);
    }
    return !!next;
  }

  async function changeSets(n: number) {
    if (!slot) return;
    const { id, exerciseId } = slot;
    if (n < slot.sets) {
      queue.drop(exerciseId, n);
      setCells((c) => {
        const copy = { ...c };
        for (let k = n + 1; k <= slot.sets; k++) delete copy[keyOf(exerciseId, k)];
        return copy;
      });
    }
    await edit(() => setSetCount(sessionId, id, exerciseId, n), "Couldn't change the sets");
  }

  async function remove() {
    if (!slot) return;
    const { id, exerciseId } = slot;
    queue.drop(exerciseId);
    if (await edit(() => removeExercise(sessionId, id), `Couldn't remove ${slot.name}`)) {
      setCells((c) => Object.fromEntries(Object.entries(c).filter(([k]) => !k.startsWith(`${exerciseId}:`))));
      setSheet(null);
    }
  }

  const home = editing ? "/history" : "/";
  function leave() {
    void queue.flush();
    router.push(home);
    router.refresh();
  }

  async function finish() {
    setBusy(true);
    try {
      if (!(await queue.flush())) throw new Error("offline");
      await finishSession(sessionId);
      setRest(null);
      setFinished(new Date().toISOString());
    } catch {
      toast.error("Couldn't save the workout", { description: "Your sets are kept on this phone. Try again once you're online" });
    } finally {
      setBusy(false);
    }
  }

  async function discard() {
    setBusy(true);
    try {
      await deleteWorkoutSession(sessionId);
      leave();
    } catch {
      setBusy(false);
      toast.error("Couldn't discard the workout", { description: "Check your connection and try again" });
    }
  }

  function pickBar(kg: number) {
    setBar(kg);
    document.cookie = `${BAR_COOKIE}=${kg}; path=/; max-age=63072000; samesite=lax`;
  }

  function pickPairs(on: boolean) {
    setPairs(on);
    document.cookie = `${PAIRS_COOKIE}=${on ? "on" : "off"}; path=/; max-age=63072000; samesite=lax`;
  }

  const inWorkout = new Set(slots.filter((s) => s.kind !== "logged").map((s) => s.name));
  const current = slot ? cell(slot, setNo) : null;
  const weightNum = current ? parseNum(current.weight) : null;
  const ready = !!current && parseNum(current.reps) != null && (!slot?.weighted || weightNum != null);
  const group = slot ? groupOf(step) : [];
  const partners = slot ? pairOf(step).filter((i) => i !== step) : [];
  const allDoneHere = firstOpen === undefined;
  const nextStep = slots.findIndex((s, i) => i > step && doneIn(s) < s.sets);

  const records = slots.flatMap((s) => {
    const best = Array.from({ length: s.sets }, (_, i) => cell(s, i + 1))
      .filter((c) => isRecord(s, c))
      .sort((a, b) => valueOf(s, b) - valueOf(s, a))[0];
    return best ? [{ s, c: best }] : [];
  });
  const volume = slots.reduce(
    (a, s) =>
      a +
      (s.weighted
        ? Array.from({ length: s.sets }, (_, i) => cell(s, i + 1))
            .filter((c) => c.done)
            .reduce((x, c) => x + (parseNum(c.weight) ?? 0) * (parseNum(c.reps) ?? 0), 0)
        : 0),
    0,
  );

  const trainedMap = (cls: string) => (
    <BodyMap
      load={muscleLoad(slots.map((s) => ({ name: s.name, sets: doneIn(s) })).filter((x) => x.sets > 0))}
      label="Muscles you trained"
      className={cls}
    />
  );

  const list = (
    <ol>
          {slots.map((s, i) => {
            const d = doneIn(s);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => {
                    goTo(i);
                    setSheet(null);
                  }}
                  className={`-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-muted ${
                    i === step ? "bg-muted" : ""
                  }`}
                >
                  <MuscleTile name={s.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{s.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {s.sets} × {fmtReps(s.targetReps)}
                      {pairs && s.superset ? `, superset ${s.superset}` : ""}
                    </span>
                  </span>
                  {d === s.sets ? (
                    <span className="grid size-7 place-items-center rounded-full bg-volt" aria-label="Done">
                      <Check className="size-4" strokeWidth={2.5} />
                    </span>
                  ) : (
                    <span className="num text-base text-muted-foreground">
                      {d}/{s.sets}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
  );
  const listActions = (
    <div className="flex gap-2">
            <Button type="button" onClick={() => setSheet("add")} variant="secondary" size="tap" className="flex-1">
              <Plus className="size-[18px]" strokeWidth={1.75} /> Add exercise
            </Button>
            <Button
              type="button"
              onClick={() => {
                setSheet(null);
                goTo(slots.length);
              }}
              size="tap" className="flex-1"
            >
              {finished ? "Summary" : "Finish"}
            </Button>
          </div>
  );

  const setChips = slot && (
    <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1" role="group" aria-label="Sets">
                {Array.from({ length: slot.sets }, (_, i) => i + 1).map((n) => {
                  const c = cell(slot, n);
                  const on = n === setNo;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setPicked(n)}
                      className={`h-14 min-w-[4.5rem] shrink-0 rounded-lg px-3 text-left transition-colors ${
                        c.done ? "bg-volt/20" : "bg-card"
                      } ${on ? "outline-2 outline-foreground" : c.done ? "" : "outline outline-border"}`}
                    >
                      <span className="flex items-center gap-1 text-xs">
                        Set {n}
                        {isRecord(slot, c) && <Trophy className="size-3.5" strokeWidth={1.75} aria-label="New best" />}
                      </span>
                      <span className="num block text-lg leading-tight whitespace-nowrap">
                        {c.done
                          ? fmtSet(slot, { weightKg: parseNum(c.weight), reps: parseNum(c.reps) })
                          : fmtReps(slot.targetReps)}
                      </span>
                    </button>
                  );
                })}
                {slot.kind !== "logged" && slot.sets < MAX_SETS && (
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => changeSets(slot.sets + 1)}
                    aria-label="Add a set"
                    variant="ghost" className="h-14 w-12 shrink-0 text-muted-foreground"
                  >
                    <Plus className="size-5" strokeWidth={1.75} />
                  </Button>
                )}
              </div>
  );
  const setRows = slot && (
    <div className="mt-5" role="group" aria-label="Sets">
      <p className="grid grid-cols-[3.5rem_1fr_1fr_1.75rem] gap-3 px-4 pb-2 text-sm text-muted-foreground" aria-hidden>
        <span>Set</span>
        <span>Last time</span>
        <span>Today</span>
      </p>
      <div className="space-y-1.5">
        {Array.from({ length: slot.sets }, (_, i) => i + 1).map((n) => {
          const c = cell(slot, n);
          const last = slot.last?.[n - 1];
          return (
            <button
              key={n}
              type="button"
              aria-pressed={n === setNo}
              onClick={() => setPicked(n)}
              className={`grid h-14 w-full grid-cols-[3.5rem_1fr_1fr_1.75rem] items-center gap-3 rounded-lg px-4 text-left transition-colors ${
                c.done ? "bg-volt/25" : "bg-muted hover:bg-secondary"
              } ${n === setNo ? "outline-2 outline-foreground" : ""}`}
            >
              <span className="font-medium">{n}</span>
              <span className="num text-lg text-muted-foreground">{last ? fmtSet(slot, last) : "–"}</span>
              <span className="num text-xl">
                {c.done ? fmtSet(slot, { weightKg: parseNum(c.weight), reps: parseNum(c.reps) }) : fmtReps(slot.targetReps)}
              </span>
              {c.done &&
                (isRecord(slot, c) ? (
                  <Trophy className="size-5" strokeWidth={1.75} aria-label="New best" />
                ) : (
                  <Check className="size-5" strokeWidth={2.25} aria-label="Done" />
                ))}
            </button>
          );
        })}
      </div>
      {slot.kind !== "logged" && slot.sets < MAX_SETS && (
        <Button
          type="button"
          disabled={busy}
          onClick={() => changeSets(slot.sets + 1)}
          variant="ghost" size="tap" className="mt-1.5 w-full text-muted-foreground hover:text-foreground"
        >
          <Plus className="size-[18px]" strokeWidth={1.75} /> Add a set
        </Button>
      )}
    </div>
  );

  const heading = slot && (
    <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="display text-3xl lg:text-5xl 2xl:text-6xl">{slot.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground lg:text-base">
                    {group.length > 1 && `${group.length > 2 ? "Circuit" : "Superset"} ${slot.superset}, ${group.indexOf(step) + 1} of ${group.length}. `}
                    {slot.original ? `Instead of ${slot.original}` : slot.kind === "logged" ? "Logged before you swapped it" : slot.muscles}
                  </p>
                </div>
                {slot.kind !== "logged" && (
                  <Button type="button" onClick={() => setSheet("swap")} disabled={busy} variant="secondary" size="tap">
                    <Repeat2 className="size-[18px]" strokeWidth={1.75} /> Swap
                  </Button>
                )}
              </div>
  );
  const logging = slot && current && (
    <>
              {slot.equipment === "barbell" && weightNum != null && weightNum > 0 && (
                <div className="mt-4">
                  <Barbell weight={weightNum} bar={bar} className="mx-auto w-full max-w-md" />
                  <div className="mt-2 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                    <p>{describePlates(weightNum, bar)}</p>
                    <div className="flex shrink-0 items-center gap-2">
                      Bar
                      <OptionSelect value={String(bar)} onChange={(v) => pickBar(Number(v))} label="Bar weight" options={BARS.map((b) => ({ value: String(b), label: `${b} kg` }))} className="w-24" />
                    </div>
                  </div>
                </div>
              )}

              {wide ? setRows : setChips}

              <div className={`mt-4 grid gap-3 ${slot.weighted ? "grid-cols-2" : ""}`}>
                {slot.weighted && (
                  <Stepper
                    label={slot.equipment === "dumbbell" ? "Kg per dumbbell" : "Kg"}
                    value={current.weight}
                    step={slot.equipment === "dumbbell" ? 1 : 2.5}
                    decimal
                    onChange={(weight) => write(slot, setNo, { ...current, weight })}
                  />
                )}
                <Stepper
                  label={slot.timed ? "Seconds" : "Reps"}
                  value={current.reps}
                  step={slot.timed ? 5 : 1}
                  onChange={(reps) => write(slot, setNo, { ...current, reps })}
                />
              </div>

              <p className="mt-4 text-sm">{slot.suggestion.note}</p>
              {slot.last && slot.last.length > 0 && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Last time: {slot.last.map((s: PerfSet) => fmtSet(slot, s)).join(", ")}
                </p>
              )}
    </>
  );
  const guide = slot && (
    <div className="px-5 pb-8 lg:px-0 lg:pb-0">
              <h3 className="font-semibold">How to do it</h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 xl:grid xl:auto-cols-fr xl:grid-flow-col xl:gap-10 xl:space-y-0 text-[15px] leading-relaxed marker:text-muted-foreground">
                {slot.cues.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ol>
              {slot.avoid && (
                <p className="mt-3 text-[15px] leading-relaxed">
                  <span className="font-semibold">Avoid:</span> {slot.avoid}
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                {partners.length > 0 && (
                  <Button type="button" onClick={() => pickPairs(!pairs)} variant="secondary" size="tap" className="h-auto min-h-11 max-w-full py-2 text-left whitespace-normal">
                    <ArrowLeftRight className="size-[18px]" strokeWidth={1.75} />
                    {pairs ? "Do one exercise at a time" : partners.length > 1 ? "Do as a circuit" : `Superset with ${slots[partners[0]].name}`}
                  </Button>
                )}
                {slot.kind !== "logged" && slot.sets > 1 && (
                  <Button
                    type="button"
                    disabled={busy || cell(slot, slot.sets).done}
                    onClick={() => changeSets(slot.sets - 1)}
                    variant="secondary" size="tap"
                  >
                    <Minus className="size-[18px]" strokeWidth={1.75} /> One set less
                  </Button>
                )}
                <Button type="button" disabled={busy} onClick={() => setSheet("remove")} variant="secondary" size="tap">
                  <Trash2 className="size-[18px]" strokeWidth={1.75} /> Remove exercise
                </Button>
              </div>
            </div>
  );
  const drill = warmup[Math.min(drillAt, warmup.length - 1)];
  const lastDrill = drillAt >= warmup.length - 1;
  const drillDone = () => {
    setWarm((s) => new Set(s).add(drillAt));
    if (lastDrill) goTo(0);
    else setDrillAt(drillAt + 1);
  };
  const warmupList = (
    <section>
      <h2 className="display text-3xl">Warm up</h2>
      <p className="mt-1 mb-4 text-muted-foreground">
        {warm.size} of {warmup.length} done, about 8 minutes
      </p>
      <WarmupList drills={warmup} at={drillAt} done={warm} onPick={setDrillAt} />
    </section>
  );
  const summary = (
    <div className="mx-auto w-full max-w-xl px-5 py-8 lg:px-0 lg:py-0">
            <h2 className="display text-5xl">{finished ? "Workout saved" : done === 0 ? "Nothing logged yet" : "Ready to finish?"}</h2>
            {done > 0 && (
              <>
{!wide && trainedMap("panel mt-6 h-72 gap-4 py-5 sm:h-80")}
              <dl className="mt-6 grid grid-cols-3 border-y py-5">
                {(
                  [
                    ["Sets", String(done)],
                    ["Kg lifted", Math.round(volume).toLocaleString("en-US")],
                    ["Minutes", minutes != null ? String(minutes) : "–"],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <dd className="num text-4xl leading-none">{v}</dd>
                    <dt className="mt-1.5 text-sm text-muted-foreground">{k}</dt>
                  </div>
                ))}
              </dl>
              </>
            )}
            {records.length > 0 && (
              <section className="mt-8">
                <h3 className="font-semibold">New bests</h3>
                <ul className="mt-1 divide-y">
                  {records.map(({ s, c }) => (
                    <li key={s.id} className="flex items-center gap-3 py-3">
                      <Trophy className="size-[18px] shrink-0 text-signal" strokeWidth={1.75} />
                      <span className="min-w-0 flex-1 truncate">{s.name}</span>
                      <span className="num text-lg">{fmtSet(s, { weightKg: parseNum(c.weight), reps: parseNum(c.reps) })}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {!finished && done > 0 && done < total && (
              <section className="mt-8">
                <h3 className="font-semibold">Not done yet</h3>
                <ul className="mt-1 divide-y">
                  {slots.map((s, i) =>
                    doneIn(s) < s.sets ? (
                      <li key={s.id}>
                        <button type="button" onClick={() => goTo(i)} className="flex w-full items-center gap-3 py-3 text-left">
                          <span className="min-w-0 flex-1 truncate">{s.name}</span>
                          <span className="text-sm text-muted-foreground">
                            {s.sets - doneIn(s)} {s.sets - doneIn(s) === 1 ? "set" : "sets"} left
                          </span>
                          <ChevronRight className="size-[18px] text-muted-foreground" strokeWidth={1.75} />
                        </button>
                      </li>
                    ) : null,
                  )}
                </ul>
              </section>
            )}
          </div>
  );
  const bottom = rest ? (
    <RestPanel rest={rest} onChange={setRest} onClose={() => setRest(null)} />
  ) : (
    <footer className="border-t bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-5xl gap-2 px-4 py-3">
            {step > -1 && (
              <Button
                type="button"
                onClick={() => goTo(step - 1)}
                aria-label="Previous"
                variant="secondary" className="h-14 w-12 shrink-0"
              >
                <ChevronLeft className="size-5" strokeWidth={1.75} />
              </Button>
            )}
            {step === -1 && (
              <>
                <Button type="button" onClick={() => goTo(0)} variant="secondary" size="action" className="px-4 text-base">
                  Skip warm-up
                </Button>
                <Button type="button" onClick={drillDone} variant="volt" size="action" className="min-w-0 flex-1">
                  {lastDrill ? "Start workout" : "Done, next"}
                </Button>
              </>
            )}
            {slot && current && !current.done && (
              <Button
                type="button"
                onClick={logSet}
                disabled={!ready}
                variant="volt" size="action" className="flex-1 transition-transform active:scale-[0.99]"
              >
                {ready ? `Log set ${setNo}` : slot.weighted && weightNum == null ? "Enter a weight" : "Enter your reps"}
              </Button>
            )}
            {slot && current?.done && (
              <>
                <Button
                  type="button"
                  onClick={() => write(slot, setNo, { ...current, done: false })}
                  variant="secondary" size="action"
                >
                  Undo set {setNo}
                </Button>
                <Button
                  type="button"
                  onClick={() => (allDoneHere ? goTo(nextStep < 0 ? slots.length : nextStep) : setPicked(null))}
                  variant="volt" size="action" className="min-w-0 flex-1 truncate px-3"
                >
                  {!allDoneHere ? `Go to set ${firstOpen}` : nextStep < 0 ? "Summary" : "Next exercise"}
                </Button>
              </>
            )}
            {slot && !current?.done && (
              <Button
                type="button"
                onClick={() => goTo(step + 1)}
                aria-label={step + 1 < slots.length ? "Next exercise" : "Summary"}
                variant="secondary" className="h-14 w-12 shrink-0"
              >
                <ChevronRight className="size-5" strokeWidth={1.75} />
              </Button>
            )}
            {step >= slots.length &&
              (finished ? (
                <Button type="button" onClick={leave} variant="volt" size="action" className="flex-1">
                  Done
                </Button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={done > 0 ? finish : discard}
                  className={`h-14 flex-1 rounded-xl text-lg font-semibold disabled:opacity-50 ${done > 0 ? "bg-volt" : "bg-muted"}`}
                >
                  {done > 0 ? "Finish workout" : "Discard workout"}
                </button>
              ))}
          </div>
    </footer>
  );

  const header = <header className="border-b bg-card pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-1 px-2 lg:max-w-none lg:px-4">
          <Button type="button" onClick={leave} aria-label="Close, your sets are saved" variant="ghost" size="icon-tap">
            <X className="size-5" strokeWidth={1.75} />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="display truncate text-lg">{title}</h1>
            <p className="truncate text-xs text-muted-foreground">
              {done} of {total} sets{live && minutes != null ? `, ${minutes} min` : ""}
              {deload ? ", deload week" : ""}
            </p>
          </div>
          {queue.failing && (
            <span className="flex items-center gap-1.5 px-2 text-xs text-destructive" role="status">
              <CloudOff className="size-4" strokeWidth={1.75} /> {queue.unsaved} not saved yet
            </span>
          )}
          <button type="button" onClick={() => setSheet("list")} aria-label="All exercises" className={`${ICON_BTN} lg:hidden`}>
            <List className="size-5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="mx-auto flex max-w-5xl gap-1 px-4 pb-3 lg:hidden" aria-hidden>
          {slots.map((s, i) => (
            <span key={s.id} className={`h-1 flex-1 overflow-hidden rounded-full ${i === step ? "bg-foreground/35" : "bg-foreground/12"}`}>
              <span
                className="block h-full origin-left bg-volt transition-transform duration-300"
                style={{ transform: `scaleX(${s.sets ? doneIn(s) / s.sets : 0})` }}
              />
            </span>
          ))}
        </div>
      </header>;

  return (
    <div data-cat={category} className="fixed inset-0 z-40 flex flex-col bg-background">
      {header}
      {wide ? (
        <div className="grid min-h-0 flex-1 grid-cols-[17rem_minmax(0,1fr)_23rem] xl:grid-cols-[20rem_minmax(0,1fr)_27rem]">
          <aside aria-label="Exercises" className="flex min-h-0 flex-col border-r bg-card">
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{list}</div>
            <div className="border-t px-5 py-4">{listActions}</div>
          </aside>

          <main id="player-scroll" className="flex min-h-0 flex-col gap-6 overflow-y-auto px-8 py-8 xl:px-12">
            {slot ? (
              <>
                {heading}
                <ExerciseVideo key={slot.name} name={slot.name} big className="min-h-72 flex-1 rounded-2xl" />
                {guide}
              </>
            ) : step < 0 ? (
              <WarmupStage drill={drill} load={muscleLoad(slots)} />
            ) : (
              <>
                <h2 className="display text-5xl 2xl:text-6xl">{finished ? "Good work" : "What you trained"}</h2>
                {trainedMap("panel min-h-72 flex-1 gap-[6%] py-10")}
              </>
            )}
          </main>

          <aside aria-label="Log" className="flex min-h-0 flex-col border-l bg-card">
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">{step < 0 ? warmupList : slot ? logging : summary}</div>
            {bottom}
          </aside>
        </div>
      ) : (
        <>
          <main id="player-scroll" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {step < 0 && (
              <div className="mx-auto max-w-2xl space-y-10 px-5 py-5">
                <WarmupStage drill={drill} load={muscleLoad(slots)} />
                {warmupList}
              </div>
            )}
            {slot && (
              <div key={slot.id + slot.exerciseId} className="mx-auto max-w-2xl">
                <ExerciseVideo name={slot.name} className="max-h-[30dvh] w-full" />
                <div className="px-5 pt-4 pb-6">
                  {heading}
                  {logging}
                </div>
                {guide}
              </div>
            )}
            {step >= slots.length && summary}
          </main>
          {bottom}
        </>
      )}

      {/* ---- sheets ---- */}
      <Sheet open={sheet === "list"} onOpenChange={(o) => setSheet(o ? "list" : null)} title="Exercises" cat={category} footer={listActions}>
        {list}
      </Sheet>

      {sheet === "swap" && slot && (
        <ExercisePicker
          swapFor={slot.name}
          original={slot.original}
          inWorkout={inWorkout}
          cat={category}
          alwaysLabel={slot.kind === "program" && !editing ? `Use it every time I do ${title.split(" - ")[0]}` : null}
          onPick={pickSwap}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "add" && (
        <ExercisePicker
          swapFor={null}
          original={null}
          inWorkout={inWorkout}
          cat={category}
          alwaysLabel={null}
          onPick={pickAdd}
          onClose={() => setSheet(null)}
        />
      )}
      <Sheet
        open={sheet === "remove"}
        onOpenChange={(o) => setSheet(o ? "remove" : null)}
        title={`Remove ${slot?.name ?? "exercise"}?`}
        cat={category}
        description={
          slot && doneIn(slot) > 0
            ? `This deletes the ${doneIn(slot)} ${doneIn(slot) === 1 ? "set" : "sets"} you logged for it today`
            : "Only from this workout. Your program stays the same"
        }
        footer={
          <div className="flex gap-2">
            <Button type="button" onClick={() => setSheet(null)} variant="secondary" size="tap" className="flex-1">
              Keep it
            </Button>
            <Button
              type="button"
              disabled={busy}
              onClick={remove}
              variant="danger" size="tap" className="flex-1"
            >
              Remove
            </Button>
          </div>
        }
      >
        <span />
      </Sheet>
    </div>
  );
}
