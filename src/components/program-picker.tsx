"use client";

import { Button } from "@/components/ui/button";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Repeat2 } from "lucide-react";
import { toast } from "sonner";
import { MuscleTile } from "@/components/body-map";
import { Sheet } from "@/components/sheet";
import { ExercisePicker } from "@/components/workout/exercise-picker";
import { setProgram, swapProgramExercise } from "@/lib/actions";
import { daysPerWeek, fmtReps, PROGRAMS, SCHEME_INFO } from "@/lib/programs";

export function ProgramPicker({
  activeId,
  planned,
  swapped,
}: {
  activeId: string;
  /** A block plan is choosing the program. */
  planned: boolean;
  /** "DAY_KEY:original exercise" -> the exercise used instead. */
  swapped: Record<string, string>;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [target, setTarget] = useState<{ dayKey: string; original: string } | null>(null);
  const router = useRouter();
  const [pending, start] = useTransition();
  const nameIn = (dayKey: string, original: string) => swapped[`${dayKey}:${original}`] ?? original;
  const p = PROGRAMS.find((x) => x.id === openId);

  function use(id: string) {
    start(async () => {
      try {
        await setProgram(id, planned);
        toast.success(`You're on ${PROGRAMS.find((x) => x.id === id)?.name}`);
        setOpenId(null);
      } catch {
        toast.error("Couldn't change the program", { description: "Check your connection and try again" });
      }
    });
  }

  async function swap(name: string) {
    if (!p || !target) return false;
    try {
      await swapProgramExercise(p.id, target.dayKey, target.original, name);
      toast.success(`${nameIn(target.dayKey, target.original)} is now ${name}`);
      router.refresh();
      return true;
    } catch {
      toast.error(`Couldn't change to ${name}`, { description: "Check your connection and try again" });
      return false;
    }
  }
  const targetDay = target && p?.days.find((d) => d.key === target.dayKey);

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {PROGRAMS.map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => setOpenId(x.id)} className={`flex h-full w-full flex-col gap-5 rounded-2xl bg-card p-5 text-left transition-colors hover:bg-muted ${x.id === activeId ? "outline-2 outline-foreground" : ""}`}>
              <span className="flex gap-1" aria-hidden>
                {x.pattern.map((on, i) => {
                  const nth = x.pattern.slice(0, i).filter(Boolean).length;
                  const cat = x.days.find((d) => d.key === x.queue[nth % x.queue.length])?.category;
                  return <span key={i} data-cat={cat} className={`h-10 flex-1 rounded-sm ${on ? "bg-volt" : "bg-foreground/8"}`} />;
                })}
              </span>
              <span className="min-w-0 flex-1">
                <span className="display block text-3xl">{x.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {x.daysNote ?? daysPerWeek(x)} days a week. {x.goal}
                </span>
              </span>
              <span className="flex items-center justify-between text-sm font-medium">
                {x.id === activeId ? "In use" : "See workouts"}
                <ChevronRight className="size-[18px]" strokeWidth={1.75} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Sheet
        open={!!p && !target}
        onOpenChange={(o) => !o && setOpenId(null)}
        title={p?.name ?? ""}
        description={p?.summary}
        tall
        footer={
          p && (p.id !== activeId || planned) ? (
            <Button type="button" disabled={pending} onClick={() => use(p.id)} size="touch" className="w-full font-semibold">
              {planned ? `Stop the block plan and use ${p.name}` : `Use ${p.name}`}
            </Button>
          ) : undefined
        }
      >
        {p && (
          <div className="space-y-8">
            <p className="text-sm text-muted-foreground">Tap an exercise to change it for good</p>
            <p className="text-sm">
              <span className="font-semibold">{SCHEME_INFO[p.scheme].name}.</span> {SCHEME_INFO[p.scheme].rule}
            </p>
            {p.days.map((d) => (
              <section key={d.key} data-cat={d.category}>
                <div className="flex items-center gap-3">
                  <span className="h-5 w-1.5 rounded-full bg-volt" />
                  <h3 className="min-w-0 flex-1 font-semibold">{d.label}</h3>
                  <Link href={`/workout/${d.key}`} className="inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors hover:bg-muted">
                    Do it today
                  </Link>
                </div>
                <ul className="mt-2">
                  {d.items.map(([name, sets, reps, , , , ss], i) => (
                    <li key={name + i}>
                      <button
                        type="button"
                        onClick={() => setTarget({ dayKey: d.key, original: name })}
                        aria-label={`Change ${nameIn(d.key, name)}`}
                        className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-muted"
                      >
                      <MuscleTile name={nameIn(d.key, name)} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{nameIn(d.key, name)}</span>
                        <span className="block text-sm text-muted-foreground">
                          {sets} × {fmtReps(reps)}
                          {ss && p.id === "hybrid" && `, superset ${ss}`}
                          {nameIn(d.key, name) !== name && `, instead of ${name}`}
                        </span>
                      </span>
                      <Repeat2 className="size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.75} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Sheet>
      {target && targetDay && (
        <ExercisePicker
          swapFor={nameIn(target.dayKey, target.original)}
          original={nameIn(target.dayKey, target.original) !== target.original ? target.original : null}
          inWorkout={new Set(targetDay.items.filter((i) => i[0] !== target.original).map((i) => nameIn(target.dayKey, i[0])))}
          cat={targetDay.category}
          description={`For every ${targetDay.label.split(" - ")[0]} from now on`}
          alwaysLabel={null}
          onPick={swap}
          onClose={() => setTarget(null)}
        />
      )}
    </>
  );
}
