"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveShifts } from "@/lib/actions";
import { programById } from "@/lib/programs";
import { DAY_NAMES, isoLocal } from "@/lib/schedule";
import { forShift, SHIFT_PROGRAM_ID, SHIFTS, shiftOn, type ShiftId, type ShiftSettings } from "@/lib/shifts";

const dFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

/** Which shift is on, which days are at the office, and the workouts that follow from it. */
export function ShiftPlanner({
  initial,
  thisMonday,
  startsOn,
}: {
  initial: ShiftSettings;
  thisMonday: string;
  /** Monday the block plan reaches Shift Work, when that is still ahead. */
  startsOn: string | null;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [y, m, d] = thisMonday.split("-").map(Number);
  const weekAt = (n: number) => new Date(y, m - 1, d + n * 7);
  const [now, setNow] = useState<ShiftId>(shiftOn(weekAt(0), initial));
  const [office, setOffice] = useState(initial.office);
  const s: ShiftSettings = { monday: thisMonday, shift: now, office };
  const dirty = now !== shiftOn(weekAt(0), initial) || office.join() !== initial.office.join();
  const program = programById(SHIFT_PROGRAM_ID);

  function save() {
    start(async () => {
      try {
        await saveShifts(s);
        toast.success("Shifts saved");
        router.refresh();
      } catch {
        toast.error("Couldn't save your shifts", { description: "Check your connection and try again" });
      }
    });
  }

  return (
    <div className="card">
      <div className="flex flex-wrap items-end gap-x-10 gap-y-5 border-b p-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">This week</legend>
          <div className="flex gap-2">
            {([1, 2, 3] as const).map((id) => (
              <Button key={id} type="button" aria-pressed={now === id} onClick={() => setNow(id)} variant={now === id ? "default" : "secondary"} size="tap">
                Shift {id}
              </Button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">At the office in shift 1</legend>
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4].map((i) => {
              const on = office.includes(i);
              return (
                <Button key={i} type="button" aria-pressed={on} aria-label={DAY_NAMES[i]} onClick={() => setOffice(on ? office.filter((x) => x !== i) : [...office, i].sort())} variant={on ? "default" : "secondary"} size="tap" className="px-3 sm:px-4">
                  {DAY_NAMES[i].slice(0, 3)}
                </Button>
              );
            })}
          </div>
        </fieldset>
        {dirty && (
          <Button type="button" onClick={save} disabled={pending} size="tap" variant="volt">
            Save shifts
          </Button>
        )}
      </div>
      <ol className="divide-y">
        {[0, 1, 2, 3].map((n) => {
          const monday = weekAt(n);
          const shift = shiftOn(monday, s);
          const p = forShift(program, monday, s);
          const info = SHIFTS[shift];
          const early = !!startsOn && isoLocal(monday) < startsOn;
          return (
            <li key={n} className="grid gap-x-8 gap-y-4 p-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-center">
              <div>
                <p className="text-sm text-muted-foreground">{n === 0 ? "This week" : `From ${dFmt.format(monday)}`}</p>
                <h3 className="display mt-1 text-3xl">Shift {shift}</h3>
                <p className="mt-1 text-sm">
                  Work {info.hours}
                  <br />
                  {early ? "Your current program finishes first" : <span className="font-semibold">Train at {info.train}</span>}
                </p>
              </div>
              {!early && <div className="min-w-0">
                <ol className="grid grid-cols-7 gap-1 sm:gap-2">
                  {p.pattern.map((on, i) => {
                    const day = on ? p.days.find((x) => x.key === p.queue[p.pattern.slice(0, i).filter(Boolean).length]) : undefined;
                    const [name, focus] = (day?.label ?? (p.office?.includes(i) ? "Office" : "Rest")).split(" - ");
                    return (
                      <li key={i} data-cat={day?.category} className="min-w-0">
                        <span className={`block h-1.5 rounded-full ${day ? "bg-volt" : "bg-foreground/8"}`} />
                        <span className="mt-2 block text-xs text-muted-foreground sm:text-sm">{DAY_NAMES[i].slice(0, 3)}</span>
                        <span className={`block text-[11px] leading-tight sm:text-sm ${day ? "font-medium" : "text-muted-foreground"}`}>{name}</span>
                        {focus && <span className="hidden text-sm leading-tight text-muted-foreground xl:block">{focus}</span>}
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-3 text-sm text-muted-foreground">{info.note}</p>
              </div>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
