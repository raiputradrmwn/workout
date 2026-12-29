import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { libraryEntry, toDbRow } from "@/lib/library";
import { programById, PROGRAMS, type Program } from "@/lib/programs";
import { parsePlan, PLAN_COOKIE, slotFor, type BlockPlan, type WeekSlot } from "@/lib/block-plan";
import { getSetting, setSetting } from "@/lib/settings";
import { forShift, parseShifts, SHIFT_PROGRAM_ID, SHIFTS_KEY, shiftOn, type ShiftId } from "@/lib/shifts";

export const PROGRAM_COOKIE = "program";

/**
 * Make sure an Exercise row exists for each name. Returns name -> id.
 * Safe when two requests run at once: the insert skips names the other one just added.
 */
export async function ensureExercises(names: string[]) {
  const unique = [...new Set(names)];
  const find = () => db.exercise.findMany({ where: { name: { in: unique } }, select: { id: true, name: true } });
  let rows = await find();
  const missing = unique.filter((n) => !rows.some((r) => r.name === n));
  if (missing.length) {
    const data = missing.map((name) => {
      const entry = libraryEntry(name);
      if (!entry) throw new Error(`Exercise is not in the library: ${name}`);
      return toDbRow(entry);
    });
    await db.exercise.createMany({ data, skipDuplicates: true });
    rows = await find();
  }
  return new Map(rows.map((r) => [r.name, r.id]));
}

const SWAPS_KEY = "program-swaps";

/** Swaps kept for every session: dayExerciseId -> exercise name. */
export async function programSwaps(): Promise<Record<string, string>> {
  try {
    const raw = await getSetting(SWAPS_KEY);
    const v = raw ? JSON.parse(raw) : {};
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export async function saveProgramSwap(dayExerciseId: string, name: string | null) {
  const all = { ...(await programSwaps()) };
  if (name) all[dayExerciseId] = name;
  else delete all[dayExerciseId];
  await setSetting(SWAPS_KEY, JSON.stringify(all));
}

/**
 * Buat WorkoutDay + DayExercise untuk hari program yang belum ada.
 * Hari yang sudah ada tidak diubah, jadi data lama aman.
 */
export async function ensureProgramDays(program: Program) {
  const keys = program.days.map((d) => d.key);
  const have = await db.workoutDay.findMany({
    where: { key: { in: keys } },
    select: { key: true },
  });
  const missing = program.days.filter((d) => !have.some((h) => h.key === d.key));
  if (missing.length === 0) return;

  const ids = await ensureExercises(missing.flatMap((d) => d.items.map((i) => i[0])));
  const maxOrder = await db.workoutDay.aggregate({ _max: { order: true } });
  let order = (maxOrder._max.order ?? 0) + 1;

  for (const d of missing) {
    await db.workoutDay
      .create({
      data: {
        key: d.key,
        label: d.label,
        category: d.category,
        order: order++,
        exercises: {
          create: d.items.map(([name, sets, reps, rest, w, r], i) => ({
            exerciseId: ids.get(name)!,
            order: i + 1,
            targetSets: sets,
            targetReps: reps,
            restSeconds: rest,
            suggestWeight: w,
            suggestReps: r,
          })),
        },
      },
      })
      .catch((e: { code?: string }) => {
        if (e.code !== "P2002") throw e; // another request created this day first
      });
  }
}

const PICK_KEY = "today-pick";

/** The workout chosen for this date instead of the scheduled one. */
export async function pickedDay(dateISO: string): Promise<string | null> {
  const [date, key] = ((await getSetting(PICK_KEY)) ?? "").split(":");
  return date === dateISO && PROGRAMS.some((p) => p.days.some((d) => d.key === key)) ? key : null;
}

export async function savePickedDay(dateISO: string, key: string | null) {
  await setSetting(PICK_KEY, key ? `${dateISO}:${key}` : "");
}

export type ActiveContext = {
  program: Program;
  plan: BlockPlan | null;
  slot: WeekSlot | null;
  /** Rencana blok sudah lewat; program blok terakhir dipakai terus. */
  finished: boolean;
  /** This week's shift, when the active program follows the shift rota. */
  shift: ShiftId | null;
};

/** Program aktif untuk tanggal tertentu: dari rencana blok kalau ada, kalau tidak dari pilihan tunggal. */
/** Nilai tersimpan: database dulu, cookie sebagai cadangan (dan disalin ke DB bila DB masih kosong). */
async function stored(key: string): Promise<string | undefined> {
  const fromDb = await getSetting(key);
  if (fromDb != null) return fromDb || undefined; // "" = sengaja dikosongkan di DB
  const fromCookie = (await cookies()).get(key)?.value;
  if (fromDb === null && fromCookie) await setSetting(key, fromCookie);
  return fromCookie;
}

export async function getActiveContext(date = new Date()): Promise<ActiveContext> {
  const plan = parsePlan(await stored(PLAN_COOKIE));
  const hit = plan ? slotFor(plan, date) : null;
  const base = hit ? hit.slot.program : programById(await stored(PROGRAM_COOKIE));
  await ensureProgramDays(base);
  const shifts = base.id === SHIFT_PROGRAM_ID ? parseShifts(await getSetting(SHIFTS_KEY)) : null;
  return {
    program: shifts ? forShift(base, date, shifts) : base,
    plan,
    slot: hit?.slot ?? null,
    finished: hit?.finished ?? false,
    shift: shifts && shiftOn(date, shifts),
  };
}

export async function getActiveProgram(date = new Date()): Promise<Program> {
  return (await getActiveContext(date)).program;
}

/** Tells for any date whether it falls in a deload week of the block plan. */
export async function deloadWeeks(): Promise<(date: Date) => boolean> {
  const plan = parsePlan(await stored(PLAN_COOKIE));
  return (date) => !!(plan && slotFor(plan, date)?.slot.deload);
}
