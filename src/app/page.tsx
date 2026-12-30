import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight, Check } from "lucide-react";
import { BodyMap, MuscleTile } from "@/components/body-map";
import { WorkoutChooser } from "@/components/workout/workout-chooser";
import { db } from "@/lib/db";
import { toggleSkipDay, treadmillSuggestion } from "@/lib/actions";
import { PAIRS_COOKIE, readPairs } from "@/lib/pairs";
import { BAR_COOKIE, describePlates, readBar } from "@/lib/plates";
import { DAY_NAMES, effectiveDayKey, isoLocal, mondayIndex, mondayOf, startOfToday, weekPlan } from "@/lib/schedule";
import { getActiveContext, pickedDay } from "@/lib/program-state";
import { dayLabel, daysPerWeek, fmtReps, PROGRAMS } from "@/lib/programs";
import { motivation } from "@/lib/motivation";
import { SHIFTS } from "@/lib/shifts";
import { muscleLoad } from "@/lib/muscles";
import { buildDayPreview, buildSessionView } from "@/lib/session-view";
import type { Slot } from "@/lib/session-edits";

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

function goal(s: Slot) {
  const { weight, reps } = s.suggestion;
  if (s.weighted) return weight != null ? `${weight} kg × ${reps ?? "–"}` : "Set a weight";
  return reps != null ? `${reps} ${s.timed ? "sec" : "reps"}` : "–";
}

export default async function TodayPage() {
  const now = new Date();
  const todayISO = isoLocal(now);
  const todayIdx = mondayIndex(now);
  const start = startOfToday(now);
  const end = new Date(start.getTime() + 86400000);
  const weekStart = mondayOf(now);
  const weekEnd = new Date(weekStart.getTime() + 7 * 86400000);

  const ctx = await getActiveContext(now);
  const program = ctx.program;
  const [skippedRows, weekSessions, treadmill, tmSuggest, mot, jar, picked] = await Promise.all([
    db.skippedDay.findMany({ where: { date: { gte: weekStart, lt: weekEnd } } }),
    db.workoutSession.findMany({
      where: { date: { gte: weekStart, lt: weekEnd } },
      select: {
        id: true,
        date: true,
        finishedAt: true,
        day: { select: { key: true, label: true, category: true } },
        setLogs: { where: { done: true }, select: { id: true } },
      },
      orderBy: { date: "asc" },
    }),
    db.treadmillSession.findFirst({ where: { date: { gte: start, lt: end } } }),
    treadmillSuggestion(),
    motivation(),
    cookies(),
    pickedDay(todayISO),
  ]);
  const bar = readBar(jar.get(BAR_COOKIE)?.value);
  const pairs = readPairs(jar.get(PAIRS_COOKIE)?.value, program.id);
  const skipped = new Set(skippedRows.map((r) => isoLocal(r.date)));
  const skippedToday = skipped.has(todayISO);
  const week = weekPlan(now, skipped, program);
  const scheduled = effectiveDayKey(now, skipped, program);
  const dayKey = picked ?? scheduled;
  const trained = new Map(weekSessions.filter((s) => s.setLogs.length > 0).map((s) => [isoLocal(s.date), s.day]));
  const info = new Map(PROGRAMS.flatMap((p) => p.days).map((d) => [d.key, d]));

  const session = weekSessions.find((s) => s.day.key === dayKey && s.date >= start && s.date < end);
  const nextIdx = week.findIndex((w, i) => i > todayIdx && w.key);
  const showKey = dayKey ?? (nextIdx >= 0 ? week[nextIdx].key : program.queue[0])!;
  const view = session ? await buildSessionView(session.id) : await buildDayPreview(showKey, now);
  const slots = view?.slots ?? [];
  const [name, focus] = (view?.label ?? "").split(" - ");
  const sets = slots.reduce((a, s) => a + s.sets, 0);
  const minutes = Math.round(slots.reduce((a, s) => a + s.sets * (s.restSeconds + 40), 0) / 60);
  const isDone = !!session?.finishedAt;
  const logged = session?.setLogs.length ?? 0;
  const tm = treadmill ?? tmSuggest;

  const status = dayKey
    ? dateFmt.format(now)
    : `${skippedToday ? "Today is skipped" : program.office?.includes(todayIdx) ? "Office day" : "Rest day"}. Next up ${nextIdx >= 0 ? DAY_NAMES[nextIdx] : "on Monday"}`;
  const quiet = "inline-flex h-12 items-center justify-center rounded-xl bg-muted px-5 font-medium transition-colors hover:bg-secondary";

  return (
    <div data-cat={view?.day.category} className="space-y-8 lg:space-y-10">
      <section data-cat={view?.day.category} className="panel relative grid overflow-hidden lg:min-h-[calc(100dvh-13rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="z-10 flex flex-col p-5 sm:p-8 lg:p-10 xl:p-12">
          <p className="font-medium">{status}</p>
          {ctx.shift && (
            <p className="mt-1 text-muted-foreground">
              Shift {ctx.shift}, {SHIFTS[ctx.shift].hours}. Best time to train {SHIFTS[ctx.shift].train}
            </p>
          )}
          <h1 className="display mt-3 text-8xl leading-[0.9] sm:text-9xl xl:text-[11rem] 2xl:text-[14rem]">{name}</h1>
          {focus && <p className="mt-5 text-2xl font-medium xl:mt-8">{focus}</p>}
          <BodyMap load={muscleLoad(slots)} label={`Muscles in ${name}`} className="my-6 h-72 gap-4 sm:h-96 lg:hidden" />
          <dl className="mt-auto flex gap-8 lg:pt-10">
            {(
              [
                [slots.length, "exercises"],
                [sets, "sets"],
                [minutes, "minutes"],
              ] as const
            ).map(([v, k]) => (
              <div key={k}>
                <dd className="num text-4xl leading-none">{v}</dd>
                <dt className="mt-1 text-sm">{k}</dt>
              </div>
            ))}
          </dl>
          {view?.deload && <p className="mt-3 font-medium">Deload week: about 60% weight, 2-3 sets</p>}
          <div className="mt-6 max-w-lg">
            <Link
              href={`/workout/${showKey}`}
              className="flex h-16 items-center justify-center gap-3 rounded-xl bg-volt text-xl font-semibold transition-transform active:scale-[0.99]"
            >
              {isDone ? "View workout" : logged ? `Continue, ${logged} of ${sets} sets done` : dayKey ? "Start workout" : `Do ${name} today`}
              <ArrowRight className="size-5" strokeWidth={2} />
            </Link>
            <div className="mt-2 flex gap-2">
              <WorkoutChooser current={dayKey} scheduled={scheduled} activeId={program.id} className={`${quiet} flex-1`} />
              {!isDone && !logged && !picked && (scheduled || skippedToday) && (
                <form action={toggleSkipDay.bind(null, todayISO)}>
                  <button type="submit" className={quiet}>
                    {skippedToday ? "Undo skip" : "Skip today"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
        <div className="relative hidden lg:block">
          <BodyMap load={muscleLoad(slots)} label={`Muscles in ${name}`} className="absolute inset-0 gap-[4%] py-10 pr-8" />
        </div>
      </section>

      {/* week */}
      <section aria-label="This week">
        <ol className="grid grid-cols-7 gap-1 sm:gap-2">
          {week.map((w, i) => {
            const today = i === todayIdx;
            const did = trained.get(w.iso);
            const key = did?.key ?? (today ? dayKey : w.key);
            const d = key ? info.get(key) : undefined;
            const label = did ? dayLabel(did.key, did.label) : d ? d.label : w.skipped ? "Skipped" : program.office?.includes(i) ? "Office" : "Rest";
            return (
              <li key={w.iso} data-cat={did?.category ?? d?.category} aria-current={today ? "date" : undefined} aria-label={`${DAY_NAMES[i]}: ${label}${did ? ", done" : ""}`}>
                <span className={`block h-1.5 rounded-full ${did ? "bg-volt" : key ? "bg-volt opacity-35" : "bg-foreground/8"}`} />
                <span className={`mt-2 flex items-center gap-1 text-sm ${today ? "font-semibold" : "text-muted-foreground"}`}>
                  {DAY_NAMES[i].slice(0, 3)}
                  {did && <Check className="size-3.5" strokeWidth={2.5} />}
                </span>
                <span className={`hidden truncate text-sm sm:block ${today ? "" : "text-muted-foreground"}`}>{label.split(" - ")[0]}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-12 gap-y-10 pt-2 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <h2 className="display text-4xl">Exercises</h2>
          <ol className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {slots.map((s) => (
              <li key={s.id} className="card flex items-center gap-4 p-3 pr-5">
                <MuscleTile name={s.name} className="size-20 xl:size-24" />
                <div className="min-w-0 flex-1">
                  <p className="leading-snug font-medium">{s.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {s.sets} × {fmtReps(s.targetReps)}
                    {pairs && s.superset && `, superset ${s.superset}`}
                  </p>
                  <p className="num mt-1 text-2xl leading-none">
                    {goal(s)}
                    {s.suggestion.kind === "increase" && <span className="ml-2 font-sans text-xs font-medium text-signal">Up from last time</span>}
                  </p>
                  {s.equipment === "barbell" && s.suggestion.weight != null && (
                    <p className="mt-1 text-xs text-muted-foreground">{describePlates(s.suggestion.weight, bar)}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid gap-10 sm:grid-cols-2 xl:grid-cols-1">
          <section>
            <h2 className="display text-4xl">Your run</h2>
            <dl className="mt-4 divide-y border-y">
              {(
                [
                  ["Workouts this week", `${mot.weekDone} of ${daysPerWeek(program)}`],
                  ["Days in a row", String(mot.streak)],
                  ["New bests in 30 days", String(mot.prs30)],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 py-3">
                  <dt>{k}</dt>
                  <dd className="num text-3xl leading-none">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section data-cat="CARDIO" className="card p-5">
            <h2 className="display text-4xl">Treadmill</h2>
            <p className="mt-3 font-medium">
              {tm.minutes} min, incline {tm.incline}, {tm.speed} km/h
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{treadmill?.finishedAt ? "Done today" : tmSuggest.note}</p>
            <Link href="/treadmill" className="mt-5 flex h-12 items-center justify-center rounded-xl bg-muted font-medium transition-colors hover:bg-secondary">
              {treadmill?.finishedAt ? "Open treadmill" : "Start the timer"}
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
