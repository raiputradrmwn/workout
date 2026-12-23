/** One warm-up drill, shown on its own. `secs` gives it a timer. */
export type Drill = { name: string; amount: string; unit: string; cue: string; secs?: number; shapes: string[] };

const F = "front-";
const B = "back-";

const GENERAL: Drill[] = [
  { name: "Easy walk", amount: "4:00", unit: "treadmill or marching", secs: 240, cue: "Go until you feel warm and sweat a little", shapes: [F + "quadriceps", F + "calves", B + "calves", B + "hamstring", B + "gluteal"] },
  { name: "Leg swings", amount: "10", unit: "each leg, front to back then side to side", cue: "Hold on to something and let the leg swing higher each time", shapes: [F + "adductors", B + "hamstring", B + "gluteal"] },
  { name: "Arm circles", amount: "15", unit: "forward, then 15 back", cue: "Start small and make the circles bigger", shapes: [F + "deltoids", B + "deltoids"] },
  { name: "Cat-cow", amount: "8", unit: "slow", cue: "On hands and knees, round your back, then let it sink", shapes: [B + "lower-back", B + "upper-back", F + "abs"] },
  { name: "Bodyweight squat", amount: "15", unit: "reps", cue: "Slow and controlled, as deep as you can", shapes: [F + "quadriceps", B + "gluteal"] },
];

const RAMP: Drill = { name: "Ramp-up sets", amount: "2", unit: "light sets of your first exercise", cue: "Empty bar or about half your weight, before the first working set", shapes: [] };

const BY_CATEGORY: Record<"PUSH" | "PULL" | "LEGS", Drill[]> = {
  PUSH: [
    { name: "Band pull-apart", amount: "15", unit: "reps", cue: "Arms straight, pull the band to your chest", shapes: [B + "deltoids", B + "upper-back"] },
    { name: "Scapular push-up", amount: "10", unit: "reps", cue: "Elbows locked, only your shoulder blades move", shapes: [F + "chest", B + "upper-back"] },
    { name: "Slow push-up", amount: "10", unit: "reps", cue: "Three seconds down, then push up", shapes: [F + "chest", B + "triceps", F + "deltoids"] },
  ],
  PULL: [
    { name: "Dead hang", amount: "0:20", unit: "or 10 scapular pulls", secs: 20, cue: "Hang from the bar and pull your shoulders down", shapes: [B + "lats", F + "forearm", B + "forearm"] },
    { name: "Light band row", amount: "15", unit: "reps", cue: "Squeeze your shoulder blades together", shapes: [B + "upper-back", B + "lats"] },
    { name: "Band face pull", amount: "15", unit: "reps", cue: "Pull towards your forehead with your elbows high", shapes: [B + "deltoids", B + "trapezius"] },
  ],
  LEGS: [
    { name: "Glute bridge", amount: "15", unit: "reps", cue: "Push through your heels and squeeze at the top", shapes: [B + "gluteal", B + "hamstring"] },
    { name: "Walking lunge", amount: "8", unit: "each leg", cue: "Long steps, back knee close to the floor", shapes: [F + "quadriceps", B + "gluteal"] },
    { name: "Ankle rocks", amount: "10", unit: "each leg", cue: "Heel down, push your knee over your toes", shapes: [F + "calves", B + "calves"] },
    { name: "90/90 hip switch", amount: "8", unit: "each side", cue: "Sit down and turn both knees from side to side", shapes: [F + "adductors", B + "gluteal"] },
  ],
};

const COMBO: Record<string, (keyof typeof BY_CATEGORY)[]> = {
  UPPER: ["PUSH", "PULL"],
  LOWER: ["LEGS"],
  FULL: ["LEGS", "PUSH"],
};

export function warmupFor(category: string): Drill[] {
  const cats = COMBO[category] ?? (category in BY_CATEGORY ? [category as keyof typeof BY_CATEGORY] : []);
  return [...GENERAL, ...cats.flatMap((c) => BY_CATEGORY[c]), ...(cats.length ? [RAMP] : [])];
}
