import { musclesOf, type Shape } from "@/lib/muscles";

type Side = "front" | "back";
const SRC = "/body.svg";

function Figure({ side, lit, viewBox, className }: { side: Side; lit: [Shape, number][]; viewBox: string; className?: string }) {
  return (
    <svg viewBox={viewBox} className={className} aria-hidden>
      <use href={`${SRC}#${side}`} fill="var(--body)" />
      {lit
        .filter(([s]) => s.startsWith(side))
        .map(([s, o]) => (
          <g key={s}>
            <use href={`${SRC}#${s}`} fill="var(--body-base)" />
            <use href={`${SRC}#${s}`} fill="var(--lit)" fillOpacity={o} />
          </g>
        ))}
    </svg>
  );
}

/** Front and back of the body, with the trained muscles in the workout colour. */
export function BodyMap({ load, label, className = "" }: { load: Record<Shape, number>; label: string; className?: string }) {
  const max = Math.max(1, ...Object.values(load));
  const lit = Object.entries(load).map(([s, v]): [Shape, number] => [s, 0.25 + 0.75 * Math.sqrt(v / max)]);
  return (
    <div role="img" aria-label={label} className={`flex justify-center ${className}`}>
      <Figure side="front" lit={lit} viewBox="40 90 644 1210" className="h-full" />
      <Figure side="back" lit={lit} viewBox="40 90 644 1210" className="h-full" />
    </div>
  );
}

/** Where to look for a muscle: x y width height, around the middle of the figure. */
const CROPS: [RegExp, string][] = [
  [/quadriceps|adductors|hamstring/, "142 660 440 440"],
  [/calves/, "142 850 440 440"],
  [/gluteal/, "142 560 440 440"],
  [/abs|obliques|lower-back/, "152 400 420 420"],
  [/forearm/, "62 400 600 600"],
  [/.*/, "122 250 480 480"],
];

/** Small tile for lists, zoomed in on the main muscle. */
export function MuscleTile({ name, className = "size-14" }: { name: string; className?: string }) {
  const { main, helpers } = musclesOf(name);
  const first = main[0] ?? "front";
  const side: Side = first.startsWith("back") ? "back" : "front";
  const crop = main.length > 5 || !main.length ? "40 90 644 1210" : CROPS.find(([re]) => re.test(first))![1];
  return (
    <span className={`block shrink-0 overflow-hidden rounded-md bg-tile ${className}`}>
      <Figure side={side} viewBox={crop} className="size-full" lit={[...helpers.map((s): [Shape, number] => [s, 0.35]), ...main.map((s): [Shape, number] => [s, 1])]} />
    </span>
  );
}
