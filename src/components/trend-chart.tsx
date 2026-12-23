"use client";

import { useId, useState } from "react";

/** Smooth path that never overshoots the data (monotone cubic). */
export function smoothPath(pts: readonly (readonly [number, number])[]): string {
  if (pts.length < 2) return "";
  const n = pts.length;
  const d = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (p[0] - pts[i][0] || 1));
  const m = pts.map((_, i) =>
    i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]),
  );
  let s = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < n; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const h = (x1 - x0) / 3;
    s += `C${(x0 + h).toFixed(2)},${(y0 + m[i - 1] * h).toFixed(2)} ${(x1 - h).toFixed(2)},${(y1 - m[i] * h).toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)}`;
  }
  return s;
}

export type TrendPoint = { label: string; value: number; text: string };

export function TrendChart({
  points,
  heightClass = "h-48",
  fromZero = false,
}: {
  points: TrendPoint[];
  heightClass?: string;
  fromZero?: boolean;
}) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  if (points.length === 0) return null;
  const vals = points.map((p) => p.value);
  const max = Math.max(...vals);
  const min = fromZero ? 0 : Math.min(...vals);
  const span = max - min || 1;
  const X = (i: number) => (points.length === 1 ? 50 : (i / (points.length - 1)) * 100);
  const Y = (v: number) => (max === min && !fromZero ? 50 : 94 - ((v - min) / span) * 84);
  const pts = points.map((p, i) => [X(i), Y(p.value)] as const);
  const line = smoothPath(pts);
  const at = hover ?? points.length - 1;
  const p = points[at];

  return (
    <figure className="m-0">
      <figcaption className="flex items-baseline gap-2">
        <span className="num text-3xl leading-none">{p.text}</span>
        <span className="text-sm text-muted-foreground">{p.label}</span>
      </figcaption>
      <div
        className={`relative mt-3 touch-pan-y ${heightClass}`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
          setHover(Math.round(f * (points.length - 1)));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--volt)" stopOpacity="0.28" />
              <stop offset="1" stopColor="var(--volt)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[10, 52, 94].map((y) => (
            <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="var(--border)" vectorEffect="non-scaling-stroke" />
          ))}
          {line && (
            <>
              <path d={`${line}L100,100L0,100Z`} fill={`url(#${id})`} />
              <path d={line} fill="none" stroke="var(--volt)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </>
          )}
        </svg>
        <span
          className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-volt"
          style={{ left: `${X(at)}%`, top: `${Y(p.value)}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{points[0].label}</span>
        {points.length > 1 && <span>{points.at(-1)!.label}</span>}
      </div>
      <table className="sr-only">
        <tbody>
          {points.map((x) => (
            <tr key={x.label}>
              <th>{x.label}</th>
              <td>{x.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => [2 + (i / Math.max(1, values.length - 1)) * 92, max === min ? 16 : 28 - ((v - min) / (max - min)) * 24] as const);
  const last = pts.at(-1) ?? [48, 16];
  return (
    <svg className={className} viewBox="0 0 98 32" aria-hidden>
      <path d={smoothPath(pts)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r={3} fill="currentColor" />
    </svg>
  );
}
