// Definisi program latihan. Hari (WorkoutDay) dibuat di database secara
// otomatis saat program dipilih — tidak pernah menghapus data yang sudah ada.

export type Scheme = "double" | "linear";

/**
 * [nama gerakan, set, target reps, istirahat (dtk), saran berat awal, saran reps awal, superset?]
 * Item berurutan dengan huruf superset yang sama dikerjakan bergantian
 * (A1 → A2 → istirahat → A1 ...). Tiga gerakan atau lebih = circuit.
 */
export type TmplItem = [
  name: string,
  sets: number,
  reps: string,
  rest: number,
  suggestWeight: number | null,
  suggestReps: number,
  superset?: string,
];

export type ProgramDay = {
  key: string;
  label: string;
  category: string;
  items: TmplItem[];
};

export type Program = {
  id: string;
  name: string;
  short: string;
  goal: string;
  summary: string;
  /** Cara menaikkan beban. */
  scheme: Scheme;
  /** Senin..Minggu: true = slot latihan. */
  pattern: boolean[];
  /** Urutan hari dalam seminggu (dipakai mengisi slot latihan). */
  queue: string[];
  days: ProgramDay[];
  /** Shown instead of the number of days when it changes from week to week. */
  daysNote?: string;
  /** Days at the office this week (0 = Monday): a skipped workout never moves onto them. */
  office?: number[];
};

export const SCHEME_INFO: Record<Scheme, { name: string; rule: string }> = {
  double: {
    name: "Double progression",
    rule: "Keep the same weight until every set reaches the top of the rep range. Then add weight and start again from the bottom.",
  },
  linear: {
    name: "Linear progression",
    rule: "Complete every set and the weight goes up next session. Miss the same weight three sessions in a row, drop 10% and build back.",
  },
};

export const CATEGORY_LABEL: Record<string, string> = {
  PUSH: "Push",
  PULL: "Pull",
  LEGS: "Legs",
  CORE: "Core",
  UPPER: "Upper",
  LOWER: "Lower",
  FULL: "Full body",
};

const PPL: Program = {
  id: "ppl",
  name: "Push / Pull / Legs",
  short: "PPL",
  goal: "Muscle",
  summary:
    "Six days, every muscle twice a week with high volume. Best when you have the time and recover well.",
  scheme: "double",
  pattern: [true, true, true, true, true, true, false],
  queue: ["PUSH_A", "PULL_A", "LEGS_A", "PUSH_B", "PULL_B", "LEGS_B"],
  days: [
    {
      key: "PUSH_A",
      label: "Push A - Bench focus",
      category: "PUSH",
      items: [
        ["Barbell Bench Press", 4, "6-8", 150, 30, 8],
        ["Incline Dumbbell Press", 3, "8-12", 90, 10, 10],
        ["Seated Dumbbell Shoulder Press", 3, "8-12", 90, 8, 10],
        ["Dumbbell Lateral Raise", 3, "12-20", 60, 5, 15],
        ["Overhead Dumbbell Triceps Extension", 3, "10-15", 60, 8, 12, "A"],
        ["Bench Dips", 2, "12-20", 45, null, 15, "A"],
      ],
    },
    {
      key: "PULL_A",
      label: "Pull A - Pull-up focus",
      category: "PULL",
      items: [
        ["Pull-up", 4, "AMRAP", 150, null, 5],
        ["Barbell Bent-over Row", 4, "8-10", 120, 30, 9],
        ["One-arm Dumbbell Row", 3, "10-12", 90, 12, 11],
        ["Dumbbell Biceps Curl", 3, "10-15", 60, 8, 12, "A"],
        ["Band Face Pull", 3, "15-20", 45, null, 18, "A"],
      ],
    },
    {
      key: "LEGS_A",
      label: "Legs A - Squat focus",
      category: "LEGS",
      items: [
        ["Goblet Squat", 4, "10-15", 90, 12, 12],
        ["Romanian Deadlift", 4, "8-12", 120, 30, 10],
        ["Bulgarian Split Squat", 3, "10-12 / leg", 90, 8, 11],
        ["Barbell Hip Thrust", 3, "12-15", 75, 30, 13],
        ["Standing Calf Raise", 4, "15-20", 45, 12, 18],
      ],
    },
    {
      key: "PUSH_B",
      label: "Push B - Incline & shoulders",
      category: "PUSH",
      items: [
        ["Incline Barbell Bench Press", 4, "6-8", 150, 25, 8],
        ["Seated Dumbbell Shoulder Press", 3, "8-12", 90, 8, 10],
        ["Feet-Elevated Push-up", 3, "AMRAP", 90, null, 12],
        ["Dumbbell Lateral Raise", 4, "12-20", 60, 5, 15],
        ["Bench Dips", 3, "12-20", 45, null, 15, "A"],
        ["Overhead Dumbbell Triceps Extension", 2, "10-15", 60, 8, 12, "A"],
      ],
    },
    {
      key: "PULL_B",
      label: "Pull B - Back volume",
      category: "PULL",
      items: [
        ["Band-Assisted / Negative Pull-up", 4, "6-10", 150, null, 8],
        ["One-arm Dumbbell Row", 4, "10-12", 90, 12, 11],
        ["Band Row", 3, "12-15", 75, null, 13],
        ["Dumbbell Biceps Curl", 3, "10-15", 60, 8, 12, "A"],
        ["Band Face Pull", 3, "15-20", 45, null, 18, "A"],
        ["Hanging Knee Raise", 3, "10-15", 60, null, 12],
      ],
    },
    {
      key: "LEGS_B",
      label: "Legs B - Single-leg & glutes",
      category: "LEGS",
      items: [
        ["Barbell Back Squat", 4, "6-10", 150, 30, 8],
        ["Dumbbell Reverse Lunge", 3, "10-12 / leg", 90, 8, 11],
        ["Romanian Deadlift", 3, "10-12", 120, 30, 11],
        ["Barbell Hip Thrust", 3, "12-15", 75, 30, 13],
        ["Standing Calf Raise", 4, "15-20", 45, 12, 18],
        ["Plank", 3, "40-60 sec", 45, null, 45],
      ],
    },
  ],
};

const UPPER_LOWER: Program = {
  id: "upper-lower",
  name: "Upper / Lower",
  short: "U/L",
  goal: "Strength + muscle",
  summary:
    "Four days. One heavy day and one volume day for each half of the body. The midweek rest day makes recovery easier than PPL.",
  scheme: "double",
  pattern: [true, true, false, true, true, false, false],
  queue: ["UL_UPPER_H", "UL_LOWER_H", "UL_UPPER_V", "UL_LOWER_V"],
  days: [
    {
      key: "UL_UPPER_H",
      label: "Upper - Heavy",
      category: "UPPER",
      items: [
        ["Barbell Bench Press", 4, "4-6", 180, 30, 5],
        ["Barbell Bent-over Row", 4, "5-8", 150, 30, 6],
        ["Barbell Overhead Press", 3, "5-8", 150, 20, 6],
        ["Pull-up", 3, "AMRAP", 120, null, 5],
        ["Dumbbell Skull Crusher", 2, "8-12", 75, 8, 10, "A"],
        ["Hammer Curl", 2, "8-12", 75, 10, 10, "A"],
      ],
    },
    {
      key: "UL_LOWER_H",
      label: "Lower - Heavy",
      category: "LOWER",
      items: [
        ["Barbell Back Squat", 4, "4-6", 180, 35, 5],
        ["Romanian Deadlift", 3, "6-8", 150, 35, 7],
        ["Bulgarian Split Squat", 3, "8-10 / leg", 90, 8, 9],
        ["Standing Calf Raise", 4, "10-15", 60, 12, 12],
        ["Hanging Leg Raise", 3, "8-12", 60, null, 10],
      ],
    },
    {
      key: "UL_UPPER_V",
      label: "Upper - Volume",
      category: "UPPER",
      items: [
        ["Incline Dumbbell Press", 4, "10-15", 90, 10, 12],
        ["Chest-supported Dumbbell Row", 4, "10-15", 90, 10, 12],
        ["Arnold Press", 3, "10-15", 75, 8, 12],
        ["Band Lat Pulldown", 3, "12-15", 60, null, 13],
        ["Dumbbell Lateral Raise", 3, "15-20", 45, 5, 16],
        ["Incline Dumbbell Curl", 3, "10-15", 60, 6, 12, "A"],
        ["Band Triceps Pushdown", 3, "15-20", 45, null, 16, "A"],
      ],
    },
    {
      key: "UL_LOWER_V",
      label: "Lower - Volume",
      category: "LOWER",
      items: [
        ["Heels-elevated Goblet Squat", 4, "12-15", 90, 12, 12],
        ["Barbell Hip Thrust", 4, "10-15", 90, 35, 12],
        ["Dumbbell Walking Lunge", 3, "10-12 / leg", 90, 8, 10],
        ["Single-leg Romanian Deadlift", 3, "10-12 / leg", 75, 10, 10],
        ["Single-leg Calf Raise", 3, "12-20", 45, 10, 14],
        ["Dead Bug", 3, "8-12 / side", 45, null, 10],
      ],
    },
  ],
};

const FULL_BODY: Program = {
  id: "full-body",
  name: "Full Body 3x",
  short: "FB",
  goal: "General, short on time",
  summary:
    "Three days, whole body each session. The most efficient option for a busy week, and good for coming back after a break.",
  scheme: "double",
  pattern: [true, false, true, false, true, false, false],
  queue: ["FB_A", "FB_B", "FB_C"],
  days: [
    {
      key: "FB_A",
      label: "Full Body A",
      category: "FULL",
      items: [
        ["Barbell Back Squat", 3, "6-10", 150, 30, 8],
        ["Barbell Bench Press", 3, "6-10", 150, 30, 8],
        ["One-arm Dumbbell Row", 3, "8-12", 90, 12, 10],
        ["Dumbbell Lateral Raise", 2, "12-20", 45, 5, 15, "A"],
        ["Plank", 2, "40-60 sec", 45, null, 45, "A"],
      ],
    },
    {
      key: "FB_B",
      label: "Full Body B",
      category: "FULL",
      items: [
        ["Romanian Deadlift", 3, "8-12", 120, 30, 10],
        ["Barbell Overhead Press", 3, "6-10", 120, 20, 8],
        ["Pull-up", 3, "AMRAP", 120, null, 5],
        ["Dumbbell Reverse Lunge", 2, "10-12 / leg", 75, 8, 10],
        ["Dumbbell Biceps Curl", 2, "10-15", 45, 8, 12],
      ],
    },
    {
      key: "FB_C",
      label: "Full Body C",
      category: "FULL",
      items: [
        ["Goblet Squat", 3, "10-15", 90, 12, 12],
        ["Incline Dumbbell Press", 3, "8-12", 90, 10, 10],
        ["Barbell Bent-over Row", 3, "8-10", 120, 30, 9],
        ["Barbell Hip Thrust", 3, "10-15", 75, 30, 12],
        ["Overhead Dumbbell Triceps Extension", 2, "10-15", 45, 8, 12],
        ["Hanging Knee Raise", 2, "10-15", 45, null, 12],
      ],
    },
  ],
};

const STRENGTH: Program = {
  id: "strength-5x5",
  name: "Strength 5×5",
  short: "5×5",
  goal: "Strength",
  summary:
    "Three days, two alternating sessions of big barbell lifts. The weight goes up every session you complete. Simple, and the fastest line on the chart.",
  scheme: "linear",
  pattern: [true, false, true, false, true, false, false],
  queue: ["ST_A", "ST_B", "ST_A"],
  days: [
    {
      key: "ST_A",
      label: "5×5 - Session A",
      category: "FULL",
      items: [
        ["Barbell Back Squat", 5, "5", 180, 30, 5],
        ["Barbell Bench Press", 5, "5", 180, 30, 5],
        ["Barbell Bent-over Row", 5, "5", 150, 30, 5],
        ["Plank", 2, "40-60 sec", 45, null, 45],
      ],
    },
    {
      key: "ST_B",
      label: "5×5 - Session B",
      category: "FULL",
      items: [
        ["Barbell Back Squat", 5, "5", 180, 30, 5],
        ["Barbell Overhead Press", 5, "5", 180, 20, 5],
        ["Conventional Deadlift", 1, "5", 180, 40, 5],
        ["Chin-up", 3, "AMRAP", 120, null, 5],
      ],
    },
  ],
};

const HYBRID: Program = {
  id: "hybrid",
  name: "Hybrid Superset + Circuit",
  short: "HYB",
  goal: "Strength + conditioning",
  summary:
    "Three days. Heavy lifts paired as supersets (push + pull, legs + core), then a hard cardio circuit to finish. About 45 minutes.",
  scheme: "double",
  pattern: [true, false, true, false, true, false, false],
  queue: ["HY_A", "HY_B", "HY_C"],
  days: [
    {
      key: "HY_A",
      label: "Hybrid A - Push & pull",
      category: "UPPER",
      items: [
        ["Barbell Bench Press", 4, "6-8", 90, 30, 7, "A"],
        ["Barbell Bent-over Row", 4, "6-8", 90, 30, 7, "A"],
        ["Seated Dumbbell Shoulder Press", 3, "8-12", 60, 8, 10, "B"],
        ["Chin-up", 3, "AMRAP", 75, null, 5, "B"],
        ["Burpee", 3, "10", 0, null, 10, "C"],
        ["Dumbbell Thruster", 3, "12", 0, 8, 12, "C"],
        ["Mountain Climber", 3, "30 sec", 90, null, 30, "C"],
      ],
    },
    {
      key: "HY_B",
      label: "Hybrid B - Legs & core",
      category: "LOWER",
      items: [
        ["Barbell Back Squat", 4, "6-8", 90, 35, 7, "A"],
        ["Hanging Knee Raise", 4, "10-15", 90, null, 12, "A"],
        ["Romanian Deadlift", 3, "8-10", 75, 35, 9, "B"],
        ["Dumbbell Walking Lunge", 3, "10-12 / leg", 75, 8, 10, "B"],
        ["Jump Squat", 3, "12", 0, null, 12, "C"],
        ["Russian Twist", 3, "20", 0, 6, 20, "C"],
        ["High Knees", 3, "30 sec", 90, null, 30, "C"],
      ],
    },
    {
      key: "HY_C",
      label: "Hybrid C - Full body",
      category: "FULL",
      items: [
        ["Man Maker", 4, "6-8", 120, 8, 6],
        ["Renegade Row", 3, "8-10 / side", 60, 10, 8, "A"],
        ["Deficit Push-up", 3, "AMRAP", 60, null, 12, "A"],
        ["Dumbbell Clean & Press", 3, "8", 0, 10, 8, "B"],
        ["Skater Jump", 3, "20", 0, null, 20, "B"],
        ["Bear Crawl", 3, "30 sec", 0, null, 30, "B"],
        ["Plank", 3, "40-60 sec", 90, null, 45, "B"],
      ],
    },
  ],
};

/**
 * Follows a three-week shift rota (lib/shifts.ts). Pattern and queue below are the middle case;
 * the week's own shift replaces them. The night days repeat the main lifts in the same rep range,
 * so the weights carry straight on.
 */
const SHIFT_WORK: Program = {
  id: "shift",
  name: "Shift Work",
  short: "SHIFT",
  goal: "Strength + muscle around your shifts",
  summary:
    "Your training days follow your shift. Four workouts in a shift 2 week, three in shift 1 around your office days, two short ones in shift 3. Each full body day covers legs, a press and a pull, so a missed day costs little.",
  scheme: "double",
  pattern: [true, false, true, false, true, false, false],
  queue: ["SH_A", "SH_B", "SH_C"],
  daysNote: "2 to 4",
  days: [
    {
      key: "SH_A",
      label: "Full A - Squat & bench",
      category: "FULL",
      items: [
        ["Barbell Back Squat", 3, "5-8", 150, 35, 5],
        ["Barbell Bench Press", 4, "5-8", 150, 55, 5],
        ["One-arm Dumbbell Row", 3, "10-12", 75, 12, 10],
        ["Dumbbell Lateral Raise", 3, "12-20", 45, 5, 15, "A"],
        ["Dumbbell Skull Crusher", 3, "8-12", 45, 8, 10, "A"],
      ],
    },
    {
      key: "SH_B",
      label: "Full B - Hinge & pull-up",
      category: "FULL",
      items: [
        ["Romanian Deadlift", 3, "6-10", 120, 35, 8],
        ["Pull-up", 4, "AMRAP", 120, null, 5],
        ["Barbell Overhead Press", 3, "6-10", 120, 22.5, 6],
        ["Dumbbell Reverse Lunge", 2, "10-12 / leg", 75, 8, 10],
        ["Dumbbell Biceps Curl", 3, "10-15", 45, 8, 12, "A"],
        ["Band Face Pull", 3, "15-20", 45, null, 18, "A"],
      ],
    },
    {
      key: "SH_C",
      label: "Full C - Row & glutes",
      category: "FULL",
      items: [
        ["Barbell Bent-over Row", 4, "5-8", 120, 45, 6],
        ["Incline Dumbbell Press", 3, "8-12", 90, 10, 10],
        ["Barbell Hip Thrust", 3, "10-15", 90, 35, 12],
        ["Bulgarian Split Squat", 2, "8-12 / leg", 75, 8, 10],
        ["Standing Calf Raise", 3, "12-20", 45, 12, 15, "A"],
        ["Hanging Knee Raise", 3, "10-15", 45, null, 12, "A"],
      ],
    },
    {
      key: "SH_D",
      label: "Upper D - Shoulders & arms",
      category: "UPPER",
      items: [
        ["Arnold Press", 3, "10-15", 75, 8, 12],
        ["Band Lat Pulldown", 3, "12-15", 60, null, 13],
        ["Feet-Elevated Push-up", 3, "AMRAP", 75, null, 12],
        ["Incline Dumbbell Curl", 3, "10-15", 45, 6, 12, "A"],
        ["Band Triceps Pushdown", 3, "15-20", 45, null, 16, "A"],
      ],
    },
    {
      key: "SH_N1",
      label: "Night A - Squat & bench",
      category: "FULL",
      items: [
        ["Barbell Back Squat", 2, "5-8", 150, 35, 5],
        ["Barbell Bench Press", 2, "5-8", 150, 55, 5],
        ["One-arm Dumbbell Row", 2, "10-12", 75, 12, 10],
        ["Dumbbell Lateral Raise", 2, "12-20", 45, 5, 15, "A"],
        ["Plank", 2, "40-60 sec", 45, null, 45, "A"],
      ],
    },
    {
      key: "SH_N2",
      label: "Night B - Hinge & pull-up",
      category: "FULL",
      items: [
        ["Romanian Deadlift", 2, "6-10", 120, 35, 8],
        ["Pull-up", 2, "AMRAP", 120, null, 5],
        ["Barbell Overhead Press", 2, "6-10", 120, 22.5, 6],
        ["Dumbbell Biceps Curl", 2, "10-15", 45, 8, 12, "A"],
        ["Band Face Pull", 2, "15-20", 45, null, 18, "A"],
      ],
    },
  ],
};

export const PROGRAMS: Program[] = [SHIFT_WORK, PPL, UPPER_LOWER, FULL_BODY, STRENGTH, HYBRID];

/** Huruf superset untuk gerakan ke-`order` di hari `dayKey` (kalau namanya cocok). */
export function supersetOf(dayKey: string, order: number, name: string): string | null {
  const day = programForDay(dayKey)?.days.find((d) => d.key === dayKey);
  const item = day?.items[order - 1];
  return item && item[0] === name ? (item[6] ?? null) : null;
}
export const DEFAULT_PROGRAM_ID = PPL.id;

export function programById(id: string | undefined | null): Program {
  return PROGRAMS.find((p) => p.id === id) ?? PPL;
}

/** Program pemilik sebuah hari (berdasarkan key). */
export function programForDay(dayKey: string): Program | undefined {
  return PROGRAMS.find((p) => p.days.some((d) => d.key === dayKey));
}

export function daysPerWeek(p: Program): number {
  return p.pattern.filter(Boolean).length;
}

/** Day title from the program code. Older database rows still hold the Indonesian label. */
export function dayLabel(dayKey: string, fallback: string): string {
  return programForDay(dayKey)?.days.find((d) => d.key === dayKey)?.label ?? fallback;
}

/** Short rep target for display. Also reads the older Indonesian targets stored in the database. */
export function fmtReps(r: string): string {
  return r
    .replace("maks (AMRAP)", "max")
    .replace("AMRAP", "max")
    .replace(/ ?\/ ?(kaki|leg)/, "/leg")
    .replace(/ ?\/ ?(sisi|side)/, "/side")
    .replace(" dtk", " sec");
}
