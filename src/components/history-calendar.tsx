import Link from "next/link";

export type DayMark = { category: string; label: string; href?: string };

/** One month, each trained day filled with the colour of its workout. */
export function MonthCalendar({ year, month, marks, today }: { year: number; month: number; marks: Record<number, DayMark>; today?: number }) {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cell = "num grid aspect-square place-items-center rounded-lg text-lg";
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
        <span key={d} className="pb-1 text-center text-xs text-muted-foreground">
          {d}
        </span>
      ))}
      {Array.from({ length: lead }, (_, i) => (
        <span key={`b${i}`} />
      ))}
      {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
        const m = marks[d];
        const ring = d === today ? "outline-2 outline-foreground" : "";
        if (!m) return <span key={d} className={`${cell} ${ring} bg-card text-muted-foreground`}>{d}</span>;
        return m.href ? (
          <Link key={d} href={m.href} data-cat={m.category} aria-label={`${d}: ${m.label}`} title={m.label} className={`${cell} ${ring} bg-volt/30 transition-colors hover:bg-volt/50`}>
            {d}
          </Link>
        ) : (
          <span key={d} data-cat={m.category} title={m.label} className={`${cell} ${ring} bg-volt/30`}>
            {d}
          </span>
        );
      })}
    </div>
  );
}
