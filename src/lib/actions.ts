"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { isoLocal, startOfToday, TREADMILL_DEFAULT } from "@/lib/schedule";
import { programById, PROGRAMS } from "@/lib/programs";
import { parsePlan, PLAN_COOKIE, serializePlan, type BlockPlan } from "@/lib/block-plan";
import { setSetting } from "@/lib/settings";
import { parseShifts, SHIFTS_KEY, type ShiftSettings } from "@/lib/shifts";
import { ensureExercises, ensureProgramDays, PROGRAM_COOKIE, savePickedDay, saveProgramSwap } from "@/lib/program-state";
import { buildSessionView, savedSwapIds } from "@/lib/session-view";
import { MAX_SETS, parseEdits, serializeEdits, type SessionEdits, type Slot } from "@/lib/session-edits";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function getOrCreateSession(dayKey: string) {
  const day = await db.workoutDay.findUnique({
    where: { key: dayKey },
    select: { id: true, exercises: { select: { id: true } } },
  });
  if (!day) throw new Error(`Workout day not found: ${dayKey}`);

  const start = startOfToday();
  // A session that runs past midnight is still the same session.
  const recent = new Date(Date.now() - 4 * 60 * 60 * 1000);
  const find = () =>
    db.workoutSession.findFirst({
      where: {
        dayId: day.id,
        OR: [
          { date: { gte: start, lt: new Date(start.getTime() + DAY_MS) } },
          { date: { gte: recent }, finishedAt: null },
        ],
      },
      orderBy: [{ date: "asc" }, { id: "asc" }],
      select: { id: true },
    });

  const existing = await find();
  if (existing) return existing.id;
  const swaps = await savedSwapIds(day.exercises.map((e) => e.id));
  const created = await db.workoutSession.create({ data: { dayId: day.id, swaps }, select: { id: true } });
  const first = await find();
  if (first && first.id !== created.id) {
    // opened twice at the same moment: keep the first one
    await db.workoutSession.deleteMany({ where: { id: created.id, setLogs: { none: {} } } });
    return first.id;
  }
  return created.id;
}

export async function upsertSet(input: {
  sessionId: string;
  exerciseId: string;
  setNumber: number;
  weightKg: number | null;
  reps: number | null;
  done: boolean;
}) {
  const { sessionId, exerciseId, setNumber } = input;
  const clean = (n: number | null, max: number) =>
    n != null && Number.isFinite(n) && n >= 0 ? Math.min(n, max) : null;
  const values = {
    weightKg: clean(input.weightKg, 999),
    reps: input.reps == null ? null : clean(Math.round(input.reps), 9999),
    done: input.done,
  };
  await db.setLog.upsert({
    where: { sessionId_exerciseId_setNumber: { sessionId, exerciseId, setNumber } },
    create: { sessionId, exerciseId, setNumber, ...values },
    update: values,
  });
}

/** Load a session's edits, change them, save, and return the fresh exercise list. */
async function editSession(
  sessionId: string,
  change: (e: SessionEdits, dayExercises: { id: string; exerciseId: string }[]) => void | Promise<void>,
): Promise<Slot[]> {
  const s = await db.workoutSession.findUniqueOrThrow({
    where: { id: sessionId },
    select: { swaps: true, day: { select: { exercises: { select: { id: true, exerciseId: true } } } } },
  });
  const edits = parseEdits(s.swaps);
  await change(edits, s.day.exercises);
  await db.workoutSession.update({ where: { id: sessionId }, data: { swaps: serializeEdits(edits) } });
  const view = await buildSessionView(sessionId);
  return view?.slots ?? [];
}

/**
 * Put any library exercise in a slot. Sets already logged for the old exercise are kept.
 * `always` also uses it the next time this day comes up.
 */
export async function swapExercise(
  sessionId: string,
  slotId: string,
  exerciseName: string,
  always = false,
): Promise<Slot[]> {
  const exerciseId = (await ensureExercises([exerciseName])).get(exerciseName)!;
  return editSession(sessionId, async (e, day) => {
    const inUse = [
      ...day.filter((d) => d.id !== slotId && !e.hidden.includes(d.id)).map((d) => e.swaps[d.id] ?? d.exerciseId),
      ...e.extra.filter((x) => x.id !== slotId).map((x) => x.exerciseId),
    ];
    if (inUse.includes(exerciseId)) throw new Error("This exercise is already in the workout");

    const de = day.find((d) => d.id === slotId);
    if (de) {
      if (exerciseId === de.exerciseId) delete e.swaps[slotId];
      else e.swaps[slotId] = exerciseId;
      if (always) await saveProgramSwap(slotId, exerciseId === de.exerciseId ? null : exerciseName);
      return;
    }
    const x = e.extra.find((i) => i.id === slotId);
    if (!x) throw new Error("This exercise is no longer in the workout");
    x.exerciseId = exerciseId;
  });
}

export async function addExercise(sessionId: string, exerciseName: string): Promise<Slot[]> {
  const exerciseId = (await ensureExercises([exerciseName])).get(exerciseName)!;
  return editSession(sessionId, (e, day) => {
    // a program exercise removed earlier simply comes back
    const hidden = day.find((d) => e.hidden.includes(d.id) && (e.swaps[d.id] ?? d.exerciseId) === exerciseId);
    if (hidden) {
      e.hidden = e.hidden.filter((id) => id !== hidden.id);
      return;
    }
    const inUse =
      day.some((d) => !e.hidden.includes(d.id) && (e.swaps[d.id] ?? d.exerciseId) === exerciseId) ||
      e.extra.some((x) => x.exerciseId === exerciseId);
    if (inUse) throw new Error("This exercise is already in the workout");
    e.extra.push({ id: `x_${Date.now().toString(36)}`, exerciseId });
  });
}

/** Take an exercise out of this session, together with the sets logged for it here. */
export async function removeExercise(sessionId: string, slotId: string): Promise<Slot[]> {
  return editSession(sessionId, async (e, day) => {
    const de = day.find((d) => d.id === slotId);
    const x = e.extra.find((i) => i.id === slotId);
    const exerciseId = de
      ? (e.swaps[slotId] ?? de.exerciseId)
      : (x?.exerciseId ?? (slotId.startsWith("log_") ? slotId.slice(4) : null));
    if (!exerciseId) return;
    if (de && !e.hidden.includes(slotId)) e.hidden.push(slotId);
    e.extra = e.extra.filter((i) => i.id !== slotId);
    delete e.sets[slotId];
    await db.setLog.deleteMany({ where: { sessionId, exerciseId } });
  });
}

export async function setSetCount(sessionId: string, slotId: string, exerciseId: string, count: number): Promise<Slot[]> {
  const n = Math.min(MAX_SETS, Math.max(1, Math.round(count)));
  return editSession(sessionId, async (e) => {
    e.sets[slotId] = n;
    await db.setLog.deleteMany({ where: { sessionId, exerciseId, setNumber: { gt: n } } });
  });
}

/**
 * Change an exercise in the program itself, from now on. Picking the original undoes it.
 * Today's workout follows along as long as nothing is logged in it yet.
 */
export async function swapProgramExercise(programId: string, dayKey: string, original: string, exerciseName: string) {
  const program = PROGRAMS.find((p) => p.id === programId);
  if (!program?.days.some((d) => d.key === dayKey)) throw new Error("Unknown program day");
  await ensureProgramDays(program);
  const exerciseId = (await ensureExercises([exerciseName])).get(exerciseName)!;
  const day = await db.workoutDay.findUniqueOrThrow({
    where: { key: dayKey },
    include: { exercises: { include: { exercise: true } } },
  });
  const de = day.exercises.find((d) => d.exercise.name === original);
  if (!de) throw new Error("This exercise is no longer in the program");
  const back = exerciseId === de.exerciseId;
  await saveProgramSwap(de.id, back ? null : exerciseName);

  const open = await db.workoutSession.findMany({
    where: { dayId: day.id, finishedAt: null, date: { gte: startOfToday() }, setLogs: { none: {} } },
  });
  for (const s of open) {
    const e = parseEdits(s.swaps);
    if (back) delete e.swaps[de.id];
    else e.swaps[de.id] = exerciseId;
    await db.workoutSession.update({ where: { id: s.id }, data: { swaps: serializeEdits(e) } });
  }
  revalidatePath("/", "layout");
}

/** Train another workout today, from any program. `null` goes back to the schedule. */
export async function pickToday(dayKey: string | null) {
  if (dayKey) {
    const program = PROGRAMS.find((p) => p.days.some((d) => d.key === dayKey));
    if (!program) throw new Error("Unknown workout");
    await ensureProgramDays(program);
  }
  await savePickedDay(isoLocal(new Date()), dayKey);
  revalidatePath("/", "page");
}

/** Ganti program aktif. Hari-hari program dibuat di database bila belum ada. */
export async function setProgram(programId: string, stopPlan = false) {
  if (stopPlan) await savePlan(null);
  const program = programById(programId);
  await ensureProgramDays(program);
  const jar = await cookies();
  await setSetting(PROGRAM_COOKIE, program.id);
  jar.set(PROGRAM_COOKIE, program.id, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 2,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}

/** Marks the session finished. Editing an old session keeps its original finish time. */
export async function finishSession(sessionId: string) {
  await db.workoutSession.updateMany({
    where: { id: sessionId, finishedAt: null },
    data: { finishedAt: new Date() },
  });
  revalidatePath("/", "layout");
}

type TreadmillPlan = { incline: number; speed: number; minutes: number };

export async function startTreadmill(plan?: Partial<TreadmillPlan>) {
  const start = startOfToday();
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const existing = await db.treadmillSession.findFirst({
    where: { date: { gte: start, lt: end } },
  });
  if (existing) {
    if (plan && !existing.finishedAt) {
      await db.treadmillSession.update({
        where: { id: existing.id },
        data: {
          incline: plan.incline ?? existing.incline,
          speed: plan.speed ?? existing.speed,
          minutes: plan.minutes ?? existing.minutes,
        },
      });
    }
    return existing.id;
  }
  const rec = await db.treadmillSession.create({
    data: {
      incline: plan?.incline ?? TREADMILL_DEFAULT.incline,
      speed: plan?.speed ?? TREADMILL_DEFAULT.speed,
      minutes: plan?.minutes ?? TREADMILL_DEFAULT.minutes,
    },
  });
  revalidatePath("/treadmill", "page");
  revalidatePath("/", "page");
  return rec.id;
}

export async function finishTreadmill(
  id: string,
  data: { minutes: number; distanceKm: number | null },
) {
  await db.treadmillSession.update({
    where: { id },
    data: {
      finishedAt: new Date(),
      minutes: data.minutes,
      distanceKm: data.distanceKm,
    },
  });
  revalidatePath("/treadmill", "page");
  revalidatePath("/", "page");
  revalidatePath("/history", "page");
}

/** Skip / batal-skip sebuah hari (YYYY-MM-DD). Jadwal PPL minggu itu digeser. */
export async function toggleSkipDay(dateISO: string) {
  const [y, m, d] = dateISO.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0);
  // cari per rentang hari: skip lama (sebelum zona WIB) tersimpan di jam berbeda
  const dayStart = new Date(y, m - 1, d), dayEnd = new Date(y, m - 1, d + 1);
  const existing = await db.skippedDay.findFirst({ where: { date: { gte: dayStart, lt: dayEnd } } });
  if (existing) {
    await db.skippedDay.delete({ where: { id: existing.id } });
  } else {
    await db.skippedDay.create({ data: { date } });
  }
  revalidatePath("/", "page");
  revalidatePath("/plan", "page");
}

export async function deleteWorkoutSession(id: string) {
  await db.workoutSession.delete({ where: { id } });
  revalidatePath("/history", "page");
  revalidatePath("/", "page");
}

export async function deleteTreadmill(id: string) {
  await db.treadmillSession.delete({ where: { id } });
  revalidatePath("/history", "page");
  revalidatePath("/treadmill", "page");
  revalidatePath("/", "page");
}

export async function updateTreadmill(
  id: string,
  data: {
    incline: number;
    speed: number;
    minutes: number;
    distanceKm: number | null;
  },
) {
  await db.treadmillSession.update({ where: { id }, data });
  revalidatePath("/history", "page");
  revalidatePath("/treadmill", "page");
  revalidatePath("/", "page");
}

/** Catat / ubah sesi treadmill untuk tanggal tertentu (YYYY-MM-DD), tanpa timer. */
export async function logTreadmill(input: {
  dateISO: string;
  incline: number;
  speed: number;
  minutes: number;
  distanceKm: number | null;
}) {
  const [y, m, d] = input.dateISO.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const end = new Date(start.getTime() + 86400000);
  const existing = await db.treadmillSession.findFirst({
    where: { date: { gte: start, lt: end } },
  });
  const data = {
    incline: input.incline,
    speed: input.speed,
    minutes: input.minutes,
    distanceKm: input.distanceKm,
    finishedAt: new Date(),
  };
  if (existing) {
    await db.treadmillSession.update({ where: { id: existing.id }, data });
  } else {
    await db.treadmillSession.create({
      data: { ...data, date: new Date(y, m - 1, d, 12, 0, 0) },
    });
  }
  revalidatePath("/treadmill", "page");
  revalidatePath("/", "page");
  revalidatePath("/history", "page");
}

/** Saran setelan treadmill berikutnya berdasarkan sesi yang sudah selesai. */
export async function treadmillSuggestion(): Promise<
  TreadmillPlan & { note: string }
> {
  const finished = await db.treadmillSession.count({
    where: { finishedAt: { not: null } },
  });
  const last = await db.treadmillSession.findFirst({
    where: { finishedAt: { not: null } },
    orderBy: { date: "desc" },
  });
  const incline = last?.incline ?? TREADMILL_DEFAULT.incline;
  let speed = last?.speed ?? TREADMILL_DEFAULT.speed;
  let minutes = last?.minutes ?? TREADMILL_DEFAULT.minutes;
  let note: string;

  if (finished === 0) {
    note =
      "Start with the baseline and finish it: incline 15, 3.5 km/h, 30 minutes.";
  } else if (finished % 6 === 0 && minutes < 45) {
    minutes += 5;
    note = `${finished} sessions done. Go longer: ${minutes} minutes.`;
  } else if (finished % 3 === 0 && speed < 6) {
    speed = Math.round((speed + 0.2) * 10) / 10;
    note = `${finished} sessions done. Try ${speed} km/h.`;
  } else {
    const toNext = 3 - (finished % 3);
    note = `Keep these settings. ${toNext} more ${toNext === 1 ? "session" : "sessions"} until the next step up.`;
  }
  return { incline, speed, minutes, note };
}

/** Save the shift rota and the office days. */
export async function saveShifts(s: ShiftSettings) {
  await setSetting(SHIFTS_KEY, JSON.stringify(parseShifts(JSON.stringify(s))));
  revalidatePath("/", "layout");
}

/** Simpan / hapus rencana blok (mesocycle). `null` = kembali ke program tunggal. */
export async function savePlan(plan: BlockPlan | null) {
  const jar = await cookies();
  if (!plan) {
    await setSetting(PLAN_COOKIE, ""); // "" = sengaja dikosongkan, cookie lama tidak dipakai lagi
    jar.delete(PLAN_COOKIE);
    revalidatePath("/", "layout");
    return;
  }
  const clean = parsePlan(serializePlan(plan));
  if (!clean) throw new Error("Invalid plan");
  for (const id of new Set(clean.blocks.map((b) => b.programId))) {
    await ensureProgramDays(programById(id));
  }
  await setSetting(PLAN_COOKIE, serializePlan(clean));
  jar.set(PLAN_COOKIE, serializePlan(clean), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 2,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
