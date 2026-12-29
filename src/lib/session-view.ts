import type { Exercise, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { libraryEntry, NO_WEIGHT } from "@/lib/library";
import { performanceBefore } from "@/lib/performance";
import { dayLabel, programForDay, supersetOf } from "@/lib/programs";
import { isTimed, suggestNext } from "@/lib/progression";
import { applyDeload } from "@/lib/block-plan";
import { deloadWeeks, ensureExercises, programSwaps } from "@/lib/program-state";
import { startOfToday } from "@/lib/schedule";
import { parseEdits, targetFor, type SessionEdits, type Slot } from "@/lib/session-edits";

const DAY = {
  exercises: { orderBy: { order: "asc" }, include: { exercise: true } },
} satisfies Prisma.WorkoutDayInclude;

type DayRow = Prisma.WorkoutDayGetPayload<{ include: typeof DAY }>;
type Log = { exerciseId: string; setNumber: number; weightKg: number | null; reps: number | null; done: boolean };

/** Every exercise of a day with edits applied, plus the suggestion and logged sets for each. */
async function buildSlots(day: DayRow, edits: SessionEdits, logs: Log[], date: Date) {
  const scheme = programForDay(day.key)?.scheme ?? "double";
  type Seed = {
    id: string;
    kind: Slot["kind"];
    exerciseId: string;
    de: DayRow["exercises"][number] | null;
  };
  const seeds: Seed[] = [
    ...day.exercises
      .filter((de) => !edits.hidden.includes(de.id))
      .map((de) => ({ id: de.id, kind: "program" as const, exerciseId: edits.swaps[de.id] ?? de.exerciseId, de })),
    ...edits.extra.map((x) => ({ id: x.id, kind: "extra" as const, exerciseId: x.exerciseId, de: null })),
  ];
  // Sets logged before the exercise was swapped out stay visible as their own entry.
  const covered = new Set(seeds.map((s) => s.exerciseId));
  for (const id of new Set(logs.filter((l) => l.done && !covered.has(l.exerciseId)).map((l) => l.exerciseId)))
    seeds.push({ id: `log_${id}`, kind: "logged", exerciseId: id, de: null });

  const ids = [...new Set(seeds.map((s) => s.exerciseId))];
  const byId = new Map<string, Exercise>(day.exercises.map((de) => [de.exerciseId, de.exercise]));
  const missing = ids.filter((id) => !byId.has(id));
  const isDeload = await deloadWeeks();
  const deload = isDeload(date);
  const [rows, perf] = await Promise.all([
    missing.length ? db.exercise.findMany({ where: { id: { in: missing } } }) : [],
    performanceBefore(ids, startOfToday(date), isDeload),
  ]);
  for (const e of rows) byId.set(e.id, e);

  const slots = seeds.flatMap((seed): Slot[] => {
    const { de } = seed;
    const ex = byId.get(seed.exerciseId) ?? de?.exercise;
    if (!ex) return [];
    const lib = libraryEntry(ex.name);
    const swapped = !!de && ex.id !== de.exerciseId;
    const targetReps = de && !swapped ? de.targetReps : targetFor(ex.name, de?.targetReps ?? null);
    const mine = logs.filter((l) => l.exerciseId === ex.id);
    const lastDone = Math.max(0, ...mine.filter((l) => l.done).map((l) => l.setNumber));
    const base = seed.kind === "logged" ? lastDone : (edits.sets[seed.id] ?? de?.targetSets ?? 3);
    const p = perf.get(ex.id);
    const raw = suggestNext({
      equipment: ex.equipment,
      category: ex.category,
      compound: lib?.compound ?? false,
      targetReps,
      scheme,
      last: p?.last ?? null,
      fallbackWeight: de && !swapped ? de.suggestWeight : null,
      fallbackReps: de && !swapped ? de.suggestReps : isTimed(targetReps) ? 30 : 10,
    });
    return [
      {
        id: seed.id,
        kind: seed.kind,
        exerciseId: ex.id,
        name: ex.name,
        original: swapped ? de.exercise.name : null,
        muscles: lib?.muscles ?? ex.muscles,
        cues: lib?.cues ?? [ex.cues],
        avoid: lib?.avoid ?? null,
        equipment: ex.equipment,
        weighted: !NO_WEIGHT.has(ex.equipment),
        timed: isTimed(targetReps),
        superset: de ? supersetOf(day.key, de.order, de.exercise.name) : null,
        sets: Math.max(base, lastDone),
        targetReps,
        restSeconds: de?.restSeconds ?? (lib?.compound ? 120 : 75),
        last: p?.last ?? null,
        best: p?.best ?? 0,
        suggestion: deload ? applyDeload(raw) : raw,
        logs: mine.map((l) => ({ setNumber: l.setNumber, weightKg: l.weightKg, reps: l.reps, done: l.done })),
      },
    ];
  });
  return { slots, deload };
}

export async function buildSessionView(sessionId: string) {
  const session = await db.workoutSession.findUnique({
    where: { id: sessionId },
    include: { setLogs: true, day: { include: DAY } },
  });
  if (!session) return null;
  const { slots, deload } = await buildSlots(
    session.day,
    parseEdits(session.swaps),
    session.setLogs,
    session.date,
  );
  return {
    session,
    day: session.day,
    label: dayLabel(session.day.key, session.day.label),
    slots,
    deload,
  };
}

/** A program day as it would open now, before a session exists. */
export async function buildDayPreview(dayKey: string, date = new Date()) {
  const day = await db.workoutDay.findUnique({ where: { key: dayKey }, include: DAY });
  if (!day) return null;
  const { slots, deload } = await buildSlots(
    day,
    { swaps: await savedSwapIds(day.exercises.map((d) => d.id)), extra: [], hidden: [], sets: {} },
    [],
    date,
  );
  return { day, label: dayLabel(day.key, day.label), slots, deload };
}

/** Swaps the user chose to keep for every session, as exercise ids. */
export async function savedSwapIds(dayExerciseIds: string[]): Promise<Record<string, string>> {
  const saved = await programSwaps();
  const mine = dayExerciseIds.filter((id) => saved[id] && libraryEntry(saved[id]));
  if (mine.length === 0) return {};
  const ids = await ensureExercises(mine.map((id) => saved[id]));
  return Object.fromEntries(mine.map((id) => [id, ids.get(saved[id])!]));
}

