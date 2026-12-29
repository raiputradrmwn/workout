// Shift rota: shift 2, then 1, then 3, one week each. It decides which days of the
// Shift Work program are training days. Plain data, so the browser can use it too.

import type { Program } from "@/lib/programs";
import { isoLocal, mondayOf } from "@/lib/schedule";

export const SHIFT_PROGRAM_ID = "shift";
export const SHIFTS_KEY = "shifts";

export type ShiftId = 1 | 2 | 3;
/** `monday` is a week known to be on `shift`. Office days (0 = Monday) count in shift 1 weeks. */
export type ShiftSettings = { monday: string; shift: ShiftId; office: number[] };

export const ROTA: ShiftId[] = [2, 1, 3];
export const DEFAULT_SHIFTS: ShiftSettings = { monday: "2026-12-28", shift: 2, office: [1, 3] };

export const SHIFTS: Record<ShiftId, { hours: string; train: string; note: string }> = {
  1: { hours: "07:00 to 15:00", train: "16:30", note: "Train after work on the days you're home. Office days are rest" },
  2: { hours: "15:00 to 23:00", train: "10:00", note: "Train in the morning, before work. If you miss one, let it be Saturday" },
  3: { hours: "23:00 to 07:00", train: "16:30", note: "Sleep first, then train before work. Same weights, half the sets" },
};

const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function parseShifts(raw: string | null | undefined): ShiftSettings {
  try {
    const v = JSON.parse(raw ?? "") as ShiftSettings;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.monday) || !ROTA.includes(v.shift) || !Array.isArray(v.office)) return DEFAULT_SHIFTS;
    const office = [0, 1, 2, 3, 4].filter((d) => v.office.includes(d));
    return { monday: isoLocal(mondayOf(parse(v.monday))), shift: v.shift, office };
  } catch {
    return DEFAULT_SHIFTS;
  }
}

export function shiftOn(date: Date, s: ShiftSettings): ShiftId {
  const weeks = Math.round((mondayOf(date).getTime() - parse(s.monday).getTime()) / (7 * 86400000));
  const n = ROTA.length;
  return ROTA[(((ROTA.indexOf(s.shift) + weeks) % n) + n) % n];
}

/** Three training days away from the office, as far apart as possible and early in the week. */
function homeDays(office: number[]): number[] {
  const free = [0, 1, 2, 3, 4, 5, 6].filter((d) => !office.includes(d));
  let best = free.slice(0, 3);
  let score = -Infinity;
  for (const a of free)
    for (const b of free)
      for (const c of free) {
        if (!(a < b && b < c)) continue;
        const v = Math.min(b - a, c - b, a + 7 - c, 2) * 100 - (a + b + c);
        if (v > score) [best, score] = [[a, b, c], v];
      }
  return best;
}

const week = (days: number[]) => [0, 1, 2, 3, 4, 5, 6].map((d) => days.includes(d));

/** The Shift Work program as it runs in the week of `date`. */
export function forShift(program: Program, date: Date, s: ShiftSettings): Program {
  const shift = shiftOn(date, s);
  if (shift === 2) return { ...program, pattern: week([0, 2, 4, 5]), queue: ["SH_A", "SH_B", "SH_C", "SH_D"] };
  if (shift === 3) return { ...program, pattern: week([0, 3]), queue: ["SH_N1", "SH_N2"] };
  return { ...program, pattern: week(homeDays(s.office)), queue: ["SH_A", "SH_B", "SH_C"], office: s.office };
}
