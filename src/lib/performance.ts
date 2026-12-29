import { db } from "@/lib/db";
import { NO_WEIGHT } from "@/lib/library";
import { e1rm, type PerfSet } from "@/lib/progression";

export type Performance = { last: PerfSet[]; best: number };

/**
 * Last session and all-time best per exercise, counting only sessions before `before`.
 * A deload session counts as the last one only if it was as heavy as the normal session before it,
 * so the week after a deload goes back to the working weight.
 */
export async function performanceBefore(
  exerciseIds: string[],
  before: Date,
  isDeload: (date: Date) => boolean = () => false,
): Promise<Map<string, Performance>> {
  const out = new Map<string, Performance>();
  if (exerciseIds.length === 0) return out;
  const rows = await db.setLog.findMany({
    where: { exerciseId: { in: exerciseIds }, done: true, session: { date: { lt: before } } },
    orderBy: [{ session: { date: "desc" } }, { setNumber: "asc" }],
    select: {
      exerciseId: true,
      sessionId: true,
      setNumber: true,
      weightKg: true,
      reps: true,
      exercise: { select: { equipment: true } },
      session: { select: { date: true } },
    },
  });
  type Past = { id: string; light: boolean; top: number; sets: PerfSet[] };
  const past = new Map<string, Past[]>(); // newest first
  for (const r of rows) {
    const list = past.get(r.exerciseId) ?? [];
    let s = list.at(-1);
    if (s?.id !== r.sessionId) list.push((s = { id: r.sessionId, light: isDeload(r.session.date), top: 0, sets: [] }));
    s.top = Math.max(s.top, r.weightKg ?? 0);
    s.sets.push({ setNumber: r.setNumber, weightKg: r.weightKg, reps: r.reps });
    past.set(r.exerciseId, list);
    const p = out.get(r.exerciseId) ?? { last: [], best: 0 };
    const v = NO_WEIGHT.has(r.exercise.equipment) ? (r.reps ?? 0) : e1rm(r.weightKg ?? 0, r.reps ?? 0);
    p.best = Math.max(p.best, v);
    out.set(r.exerciseId, p);
  }
  for (const [id, list] of past) {
    const normal = list.find((s) => !s.light);
    const last = list.find((s) => !s.light || !normal || s.top >= normal.top)!;
    out.get(id)!.last = last.sets;
  }
  return out;
}
