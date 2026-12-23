import { db } from "@/lib/db";
import { NO_WEIGHT } from "@/lib/library";
import { e1rm, type PerfSet } from "@/lib/progression";

export type Performance = { last: PerfSet[]; best: number };

/** Last session and all-time best per exercise, counting only sessions before `before`. */
export async function performanceBefore(
  exerciseIds: string[],
  before: Date,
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
    },
  });
  const latest = new Map<string, string>();
  for (const r of rows) {
    if (!latest.has(r.exerciseId)) latest.set(r.exerciseId, r.sessionId);
    const p = out.get(r.exerciseId) ?? { last: [], best: 0 };
    if (latest.get(r.exerciseId) === r.sessionId)
      p.last.push({ setNumber: r.setNumber, weightKg: r.weightKg, reps: r.reps });
    const v = NO_WEIGHT.has(r.exercise.equipment) ? (r.reps ?? 0) : e1rm(r.weightKg ?? 0, r.reps ?? 0);
    p.best = Math.max(p.best, v);
    out.set(r.exerciseId, p);
  }
  return out;
}
