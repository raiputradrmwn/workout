export const BAR_COOKIE = "bar-kg";
export const BARS = [5, 7.5, 10, 15, 20] as const;
export const DEFAULT_BAR = 20;

export type Plate = { kg: number; color: string; h: number; w: number };

/** Olympic plate colours; height and width only matter for the drawing. */
const PLATES: Plate[] = [
  { kg: 25, color: "#d8372d", h: 100, w: 13 },
  { kg: 20, color: "#2f74d0", h: 100, w: 11 },
  { kg: 15, color: "#f0b820", h: 88, w: 10 },
  { kg: 10, color: "#2fa364", h: 74, w: 9 },
  { kg: 5, color: "#e6e6e2", h: 56, w: 8 },
  { kg: 2.5, color: "#d8372d", h: 44, w: 6 },
  { kg: 1.25, color: "#a9a9a5", h: 34, w: 5 },
];

export function readBar(v: string | undefined): number {
  const n = Number(v);
  return (BARS as readonly number[]).includes(n) ? n : DEFAULT_BAR;
}

/** Plates for one side of the bar, heaviest first. `rest` is what cannot be loaded exactly. */
export function platesPerSide(total: number, bar: number): { plates: Plate[]; rest: number } {
  let left = Math.max(0, (total - bar) / 2);
  const plates: Plate[] = [];
  for (const p of PLATES)
    while (left >= p.kg - 1e-6 && plates.length < 10) {
      plates.push(p);
      left -= p.kg;
    }
  return { plates, rest: Math.round(left * 100) / 100 };
}

export function describePlates(total: number, bar: number): string {
  if (total < bar) return `Lighter than your ${bar} kg bar`;
  const { plates, rest } = platesPerSide(total, bar);
  if (plates.length === 0 && rest === 0) return `Empty ${bar} kg bar`;
  const list = plates.map((p) => p.kg).join(" + ");
  if (!list) return `${bar} kg bar, ${rest} kg short per side`;
  return `${list} kg per side on a ${bar} kg bar${rest > 0 ? `, ${rest} kg short` : ""}`;
}
