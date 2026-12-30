import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BlockPlanner } from "@/components/block-planner";
import { PageHeader } from "@/components/page-header";
import { cookies } from "next/headers";
import { PAIRS_COOKIE, readPairs } from "@/lib/pairs";
import { ProgramPicker } from "@/components/program-picker";
import { ShiftPlanner } from "@/components/shift-planner";
import { db } from "@/lib/db";
import { toggleSkipDay } from "@/lib/actions";
import { DAY_NAMES, isoLocal, mondayIndex, mondayOf, weekPlan } from "@/lib/schedule";
import { getActiveContext, programSwaps } from "@/lib/program-state";
import { BodyMap } from "@/components/body-map";
import { muscleLoad } from "@/lib/muscles";
import { planWeeks } from "@/lib/block-plan";
import { getSetting } from "@/lib/settings";
import { parseShifts, SHIFT_PROGRAM_ID, SHIFTS, SHIFTS_KEY } from "@/lib/shifts";
import { dayLabel, daysPerWeek, fmtReps, PROGRAMS, SCHEME_INFO, supersetOf } from "@/lib/programs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Program" };

export default async function PlanPage() {
  const now = new Date();
  const todayISO = isoLocal(now);
  const todayIdx = mondayIndex(now);
  const ctx = await getActiveContext(now);
  const program = ctx.program;
  const pairs = readPairs((await cookies()).get(PAIRS_COOKIE)?.value, program.id);
  const weekStart = mondayOf(now);
  const weekEnd = new Date(weekStart.getTime() + 7 * 86400000);
  const [days, skippedRows, sessions, swaps, dayExercises, shifts] = await Promise.all([
    db.workoutDay.findMany({
      where: { key: { in: program.days.map((d) => d.key) } },
      include: { exercises: { orderBy: { order: "asc" }, include: { exercise: true } } },
    }),
    db.skippedDay.findMany({ where: { date: { gte: weekStart, lt: weekEnd } } }),
    db.workoutSession.findMany({
      where: { date: { gte: weekStart, lt: weekEnd }, setLogs: { some: { done: true } } },
      select: { date: true, day: { select: { key: true, label: true, category: true } } },
    }),
    programSwaps(),
    db.dayExercise.findMany({ select: { id: true, day: { select: { key: true } }, exercise: { select: { name: true } } } }),
    getSetting(SHIFTS_KEY).then(parseShifts),
  ]);
  const shiftBlock = ctx.plan && planWeeks(ctx.plan).find((w) => w.program.id === SHIFT_PROGRAM_ID);
  const swapped = Object.fromEntries(
    dayExercises.flatMap((d) => (swaps[d.id] ? [[`${d.day.key}:${d.exercise.name}`, swaps[d.id]]] : [])),
  );
  const byKey = new Map(days.map((d) => [d.key, d]));
  const trained = new Map(sessions.map((s) => [isoLocal(s.date), s.day]));
  const plan = weekPlan(now, new Set(skippedRows.map((r) => isoLocal(r.date))), program);
  const scheme = SCHEME_INFO[program.scheme];

  return (
    <div className="space-y-12">
      <div className="space-y-6">
        <PageHeader title={program.name}>
          {daysPerWeek(program)} days a week
          {ctx.slot && !ctx.finished && `, block ${ctx.slot.blockIndex + 1}, week ${ctx.slot.weekInBlock} of ${ctx.slot.blockWeeks}`}
          {ctx.slot?.deload && ", deload"}
          {ctx.shift && `, shift ${ctx.shift}, train at ${SHIFTS[ctx.shift].train}`}. {scheme.rule}
        </PageHeader>

        <section aria-label="This week" className="hidden min-h-[34rem] gap-2 xl:flex">
          {plan.map(({ iso, key, skipped }, i) => {
            const did = trained.get(iso);
            const other = did && did.key !== key ? did : null;
            const showDay = other?.key ?? key;
            const info = PROGRAMS.flatMap((p) => p.days).find((d) => d.key === showDay);
            const items = !other && key ? (byKey.get(key)?.exercises ?? []) : [];
            const [name, focus] = (other ? dayLabel(other.key, other.label) : (info?.label ?? "")).split(" - ");
            const today = i === todayIdx;
            const names = other ? (info?.items ?? []).map((x) => ({ id: x[0], name: x[0], sets: x[1], reps: x[2] })) : items.map((de) => ({ id: de.id, name: swaps[de.id] ?? de.exercise.name, sets: de.targetSets, reps: de.targetReps }));
            if (!showDay)
              return (
                <article key={iso} className="card flex min-w-20 flex-1 flex-col p-4 text-muted-foreground">
                  <h3 className="font-medium">{DAY_NAMES[i].slice(0, 3)}</h3>
                  <p className="mt-1">{skipped ? "Skipped" : program.office?.includes(i) ? "Office" : "Rest"}</p>
                  {skipped && iso >= todayISO && (
                    <form action={toggleSkipDay.bind(null, iso)} className="mt-auto">
                      <Button type="submit" variant="ghost" size="tap" className="px-2">Undo</Button>
                    </form>
                  )}
                </article>
              );
            return (
              <article key={iso} data-cat={other?.category ?? info?.category} className={`flex min-w-0 flex-[3] flex-col overflow-hidden rounded-2xl bg-card ${today ? "outline-2 outline-foreground" : ""}`}>
                <header className="border-t-4 border-t-volt p-4">
                  <p className="flex items-center justify-between text-sm font-medium">
                    {today ? "Today" : DAY_NAMES[i].slice(0, 3)}
                    {did && <Check className="size-5" strokeWidth={2.25} aria-label="Done" />}
                  </p>
                  <h3 className="display mt-1 text-4xl 2xl:text-5xl">{name}</h3>
                  <p className="truncate text-sm">{focus ?? " "}</p>
                  <BodyMap load={muscleLoad(names)} label={`Muscles in ${name}`} className="mt-4 h-36 gap-2 2xl:h-52" />
                </header>
                <ul className="flex-1 space-y-2 p-4 text-sm">
                  {names.map((e) => (
                    <li key={e.id}>
                      <span className="block leading-snug">{e.name}</span>
                      <span className="text-muted-foreground">
                        {e.sets} × {fmtReps(e.reps)}
                      </span>
                    </li>
                  ))}
                </ul>
                <footer className="flex gap-1 p-3 pt-0">
                  <Link href={`/workout/${showDay}`} className={`flex h-11 flex-1 items-center justify-center rounded-lg text-sm font-medium ${today ? "bg-primary text-primary-foreground" : "bg-muted transition-colors hover:bg-secondary"}`}>
                    {today ? "Open" : "Do today"}
                  </Link>
                  {iso >= todayISO && !did && (
                    <form action={toggleSkipDay.bind(null, iso)}>
                      <Button type="submit" variant="ghost" size="tap" className="px-3 text-muted-foreground hover:text-foreground">Skip</Button>
                    </form>
                  )}
                </footer>
              </article>
            );
          })}
        </section>
        <section aria-label="This week" className="card divide-y overflow-hidden xl:hidden">
          {plan.map(({ iso, key, skipped }, i) => {
            const day = key ? byKey.get(key) : null;
            const info = key ? program.days.find((d) => d.key === key) : null;
            const today = i === todayIdx;
            const did = trained.get(iso);
            const other = did && did.key !== key ? did : null; // trained something else that day
            return (
              <details key={iso} data-cat={other?.category ?? info?.category} className="group" open={today && !!day}>
                <summary className="flex min-h-16 list-none items-center gap-4 px-5 py-3 [&::-webkit-details-marker]:hidden">
                  <span className={`w-10 shrink-0 text-sm ${today ? "font-semibold" : "text-muted-foreground"}`}>
                    {DAY_NAMES[i].slice(0, 3)}
                  </span>
                  <span className={`h-8 w-1.5 shrink-0 rounded-full ${day || other ? "bg-volt" : "bg-muted"}`} />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate ${day || other ? "font-medium" : "text-muted-foreground"}`}>
                      {other ? dayLabel(other.key, other.label) : skipped ? "Skipped" : (info?.label ?? (program.office?.includes(i) ? "Office" : "Rest"))}
                    </span>
                    {other ? (
                      <span className="block text-sm text-muted-foreground">Planned: {info?.label ?? "rest"}</span>
                    ) : (
                      day && <span className="block text-sm text-muted-foreground">{day.exercises.length} exercises</span>
                    )}
                  </span>
                  {trained.has(iso) && <Check className="size-5 shrink-0" strokeWidth={2} aria-label="Done" />}
                  {iso >= todayISO && (key || skipped) && !trained.has(iso) && (
                    <form action={toggleSkipDay.bind(null, iso)}>
                      <Button type="submit" variant="ghost" size="tap" className="px-3 text-muted-foreground hover:text-foreground">
                        {skipped ? "Undo" : "Skip"}
                      </Button>
                    </form>
                  )}
                </summary>
                {day && !other && (
                  <div className="px-5 pb-5 pl-[5.625rem]">
                    <ul className="space-y-2 text-sm">
                      {day.exercises.map((de) => {
                        const ss = pairs && supersetOf(day.key, de.order, de.exercise.name);
                        return (
                          <li key={de.id} className="flex justify-between gap-4">
                            <span className="min-w-0">
                              {swaps[de.id] ?? de.exercise.name}
                              {ss && <span className="text-muted-foreground">, superset {ss}</span>}
                            </span>
                            <span className="num shrink-0 text-base leading-5 text-muted-foreground">
                              {de.targetSets} × {fmtReps(de.targetReps)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    <Link
                      href={`/workout/${day.key}`}
                      className={`mt-4 inline-flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium ${today ? "bg-volt" : "bg-muted transition-colors hover:bg-secondary"}`}
                    >
                      {today ? "Open workout" : "Do it today"} <ArrowRight className="size-[18px]" strokeWidth={1.75} />
                    </Link>
                  </div>
                )}
              </details>
            );
          })}
        </section>
        <p className="text-sm text-muted-foreground">Skip a day and that workout moves to the next one. The week resets on Monday.</p>
      </div>

      {(ctx.shift || shiftBlock) && (
        <section>
          <h2 className="display text-4xl">Your shifts</h2>
          <p className="mt-1 mb-4 max-w-2xl text-sm text-muted-foreground">
            The rota runs shift 2, shift 1, shift 3. Change this week if your schedule moves, and the weeks after it follow.
          </p>
          <ShiftPlanner
            key={JSON.stringify(shifts)}
            initial={shifts}
            thisMonday={isoLocal(weekStart)}
            startsOn={!ctx.shift && shiftBlock ? shiftBlock.monday : null}
          />
        </section>
      )}

      <section>
        <h2 className="display text-4xl">Programs</h2>
        <p className="mt-1 mb-4 max-w-2xl text-sm text-muted-foreground">
          {ctx.plan ? "Your block plan is choosing the program right now. Open one to switch to it, or to change its exercises." : "Open one to use it or to change its exercises."}
        </p>
        <ProgramPicker activeId={program.id} planned={!!ctx.plan} swapped={swapped} />
      </section>

      <section>
        <h2 className="display text-4xl">Block plan</h2>
        <p className="mt-1 mb-4 max-w-2xl text-sm text-muted-foreground">
          Run programs one after another, for example 4 weeks of PPL, then Upper / Lower, then 5×5. A block can end with a deload week at about 60% weight.
        </p>
        <BlockPlanner
          initial={ctx.plan}
          thisMonday={isoLocal(weekStart)}
          nextMonday={isoLocal(weekEnd)}
          todayMonday={isoLocal(weekStart)}
        />
      </section>
    </div>
  );
}
