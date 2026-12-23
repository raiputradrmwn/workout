// What a session changes compared with its program day. Stored in WorkoutSession.swaps (JSON).
// Older sessions hold a plain { [dayExerciseId]: exerciseId } map, which still parses.

import { PER_SIDE, TIMED } from "@/lib/library";
import { isTimed } from "@/lib/progression";
import type { PerfSet, Suggestion } from "@/lib/progression";

export type SessionEdits = {
  /** dayExerciseId -> exerciseId */
  swaps: Record<string, string>;
  /** Exercises added on top of the program. */
  extra: { id: string; exerciseId: string }[];
  /** Program slots removed from this session. */
  hidden: string[];
  /** Slot id -> number of sets, when changed. */
  sets: Record<string, number>;
};

export const MAX_SETS = 12;

export function parseEdits(raw: unknown): SessionEdits {
  const out: SessionEdits = { swaps: {}, extra: [], hidden: [], sets: {} };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (k === "_extra" && Array.isArray(v)) out.extra = v as SessionEdits["extra"];
    else if (k === "_hidden" && Array.isArray(v)) out.hidden = v as string[];
    else if (k === "_sets" && v && typeof v === "object") out.sets = v as Record<string, number>;
    else if (typeof v === "string") out.swaps[k] = v;
  }
  return out;
}

export function serializeEdits(e: SessionEdits) {
  return {
    ...e.swaps,
    ...(e.extra.length ? { _extra: e.extra } : {}),
    ...(e.hidden.length ? { _hidden: e.hidden } : {}),
    ...(Object.keys(e.sets).length ? { _sets: e.sets } : {}),
  };
}

/** Rep target for an exercise that replaces another: seconds and reps are not interchangeable. */
export function targetFor(name: string, original: string | null): string {
  const side = PER_SIDE[name] ? ` / ${PER_SIDE[name]}` : "";
  if (TIMED.has(name)) return original && isTimed(original) ? original : "30-45 sec";
  if (!original || isTimed(original) || /maks|amrap/i.test(original)) return `8-12${side}`;
  return original.replace(/ ?\/ ?(kaki|leg|sisi|side)/, "") + side;
}

export type Slot = {
  /** dayExerciseId, "x_…" for an added exercise, "log_…" for sets logged before a swap. */
  id: string;
  kind: "program" | "extra" | "logged";
  exerciseId: string;
  name: string;
  /** Set when this slot shows another exercise than the program does. */
  original: string | null;
  muscles: string;
  cues: string[];
  avoid: string | null;
  equipment: string;
  weighted: boolean;
  timed: boolean;
  superset: string | null;
  sets: number;
  targetReps: string;
  restSeconds: number;
  last: PerfSet[] | null;
  /** Best estimated 1RM (or reps) before this session; 0 when there is no history. */
  best: number;
  suggestion: Suggestion;
  logs: (PerfSet & { done: boolean })[];
};
