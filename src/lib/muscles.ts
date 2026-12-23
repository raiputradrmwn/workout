import { libraryEntry } from "@/lib/library";

/** Shape ids in public/body.svg. */
export type Shape = string;

const F = "front-";
const B = "back-";
/** First match wins, so the specific names come first. */
const MAP: [RegExp, Shape[]][] = [
  [/front and side delts|front delt/, [F + "deltoids"]],
  [/rear delt|rotator/, [B + "deltoids"]],
  [/side delt|shoulder/, [F + "deltoids", B + "deltoids"]],
  [/chest/, [F + "chest"]],
  [/triceps/, [B + "triceps", F + "triceps"]],
  [/brachioradialis|forearm|grip/, [F + "forearm", B + "forearm"]],
  [/biceps|brachialis/, [F + "biceps"]],
  [/lower back/, [B + "lower-back"]],
  [/upper back|mid-back/, [B + "upper-back", B + "trapezius"]],
  [/lats/, [B + "lats"]],
  [/traps/, [B + "trapezius", F + "trapezius"]],
  [/oblique|rotation/, [F + "obliques"]],
  [/abs|core/, [F + "abs"]],
  [/hip flexor|adductor/, [F + "adductors"]],
  [/quads/, [F + "quadriceps"]],
  [/hamstring/, [B + "hamstring"]],
  [/glute|hip stab/, [B + "gluteal"]],
  [/calves/, [B + "calves", F + "calves"]],
  [/legs/, [F + "quadriceps", B + "hamstring", B + "gluteal"]],
  [/full body/, [F + "chest", F + "quadriceps", F + "abs", F + "deltoids", B + "lats", B + "gluteal", B + "hamstring"]],
];

const shapesFor = (word: string) => MAP.find(([re]) => re.test(word.toLowerCase()))?.[1] ?? [];

/** Main muscles first, helpers second, from the text in the library ("Lats, biceps"). */
export function musclesOf(name: string): { main: Shape[]; helpers: Shape[] } {
  const words = (libraryEntry(name)?.muscles ?? "").split(",").map((w) => w.trim());
  const main = shapesFor(words[0] ?? "");
  const helpers = [...new Set(words.slice(1).flatMap(shapesFor))].filter((s) => !main.includes(s));
  return main.length ? { main, helpers } : { main: helpers, helpers: [] };
}

/** How much each muscle works: 1 per main set, 0.5 per helper set. */
export function muscleLoad(items: { name: string; sets: number }[]): Record<Shape, number> {
  const load: Record<Shape, number> = {};
  for (const { name, sets } of items) {
    const { main, helpers } = musclesOf(name);
    for (const s of main) load[s] = (load[s] ?? 0) + sets;
    for (const s of helpers) load[s] = (load[s] ?? 0) + sets / 2;
  }
  return load;
}
