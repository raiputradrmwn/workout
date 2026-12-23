"use client";

import type { Group } from "@/lib/library";

const PARTS: Partial<Record<Group, string[]>> = {
  dada: ["front-chest"],
  punggung: ["back-lats", "back-upper-back", "back-trapezius"],
  bahu: ["front-deltoids", "back-deltoids"],
  lengan: ["front-biceps", "front-forearm", "back-triceps", "back-forearm", "front-triceps"],
  kaki: ["front-quadriceps", "front-calves", "back-calves", "front-adductors"],
  posterior: ["back-gluteal", "back-hamstring", "back-lower-back"],
  core: ["front-abs", "front-obliques"],
};

/** Tap a muscle to filter. The buttons next to it do the same for keyboards and screen readers. */
export function MusclePicker({ value, onPick, className = "" }: { value: Group | null; onPick: (g: Group | null) => void; className?: string }) {
  return (
    <div className={`flex justify-center ${className}`} aria-hidden>
      {(["front", "back"] as const).map((side) => (
        <svg key={side} viewBox="40 90 644 1210" className="h-full">
          <use href={`/body.svg#${side}`} fill="var(--body)" />
          {(Object.entries(PARTS) as [Group, string[]][]).map(([g, shapes]) => (
            <g key={g} onClick={() => onPick(value === g ? null : g)} className={`cursor-pointer transition-[fill] ${value === g ? "fill-(--lit)" : "fill-(--body) hover:fill-(--body-hover)"}`}>
              {shapes
                .filter((s) => s.startsWith(side))
                .map((s) => (
                  <use key={s} href={`/body.svg#${s}`} />
                ))}
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}
