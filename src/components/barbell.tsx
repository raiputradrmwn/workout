import { platesPerSide } from "@/lib/plates";

/** A loaded barbell seen from the front, with the real plates for this weight. */
export function Barbell({ weight, bar, className = "" }: { weight: number; bar: number; className?: string }) {
  const { plates } = platesPerSide(weight, bar);
  const W = 360;
  const H = 104;
  const mid = H / 2;
  const collar = 104; // where the sleeve starts, from each end
  const side = (mirror: boolean) => {
    let x = collar - 7;
    return (
      <g transform={mirror ? `translate(${W} 0) scale(-1 1)` : undefined}>
        <rect x={10} y={mid - 5} width={collar - 10} height={10} rx={2} fill="#a9abad" />
        <rect x={10} y={mid - 5} width={collar - 10} height={3} rx={1.5} fill="#d5d7d8" />
        <rect x={collar - 6} y={mid - 10} width={7} height={20} rx={2} fill="#85888b" />
        {plates.map((p, i) => {
          x -= p.w + 1;
          return (
            <g key={i}>
              <rect x={x} y={mid - p.h / 2} width={p.w} height={p.h} rx={2.5} fill={p.color} />
              <rect x={x} y={mid - p.h / 2} width={2} height={p.h} rx={1} fill="#fff" opacity={0.28} />
              <rect x={x + p.w - 2} y={mid - p.h / 2} width={2} height={p.h} rx={1} fill="#000" opacity={0.22} />
            </g>
          );
        })}
      </g>
    );
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden>
      <rect x={collar} y={mid - 3} width={W - collar * 2} height={6} fill="#909396" />
      <rect x={collar} y={mid - 3} width={W - collar * 2} height={2} fill="#c9cbcc" />
      {side(false)}
      {side(true)}
    </svg>
  );
}
