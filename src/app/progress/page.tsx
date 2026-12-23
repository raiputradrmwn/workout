import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Sparkline, TrendChart } from "@/components/trend-chart";
import { BodyMap } from "@/components/body-map";
import { muscleLoad } from "@/lib/muscles";
import { GROUP_LABEL, type Group } from "@/lib/library";
import { exerciseProgress, type ExerciseProgress } from "@/lib/progress";
import { isoLocal, mondayOf, startOfToday } from "@/lib/schedule";

export const dynamic = "force-dynamic";
export const metadata = { title: "Progress" };

const dFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const metric = (p: ExerciseProgress["points"][number], weighted: boolean) => (weighted ? (p.e1rm ?? 0) : p.topReps);
const WEEKS = 12;

export default async function ProgressPage() {
  const all = await exerciseProgress();

  if (all.length === 0)
    return (
      <div className="space-y-6">
        <PageHeader title="Progress">
          Log your first set and your charts start here. <Link href="/" className="text-foreground underline underline-offset-4">Open today&apos;s workout</Link>
        </PageHeader>
      </div>
    );

  const thisMonday = mondayOf(new Date());
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const d = new Date(thisMonday);
    d.setDate(d.getDate() - (WEEKS - 1 - i) * 7);
    return { iso: isoLocal(d), date: d, kg: 0 };
  });
  const byWeek = new Map(weeks.map((w) => [w.iso, w]));
  const since = startOfToday().getTime() - 6 * 86400000;
  const groups = new Map<Group, number>();
  const recent: { name: string; sets: number }[] = [];
  for (const ex of all)
    for (const p of ex.points) {
      const d = new Date(p.date);
      if (ex.weighted) {
        const w = byWeek.get(isoLocal(mondayOf(d)));
        if (w) w.kg += p.volume;
      }
      if (d.getTime() >= since) recent.push({ name: ex.name, sets: p.sets });
      if (d.getTime() >= since && ex.group) groups.set(ex.group as Group, (groups.get(ex.group as Group) ?? 0) + p.sets);
    }
  const firstUsed = weeks.findIndex((w) => w.kg > 0);
  const shown = firstUsed < 0 ? [] : weeks.slice(firstUsed);
  const ranked = [...groups].sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-12">
      <PageHeader title="Progress" />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_32rem]">
        <section>
          <h2 className="display mb-4 text-4xl">Weight lifted per week</h2>
          {shown.length ? (
            <TrendChart
              fromZero
              heightClass="h-64 lg:h-[26rem] 2xl:h-[34rem]"
              points={shown.map((w, i) => ({
                label: i === shown.length - 1 ? "This week so far" : `Week of ${dFmt.format(w.date)}`,
                value: w.kg,
                text: `${Math.round(w.kg).toLocaleString("en-US")} kg`,
              }))}
            />
          ) : (
            <p className="text-sm text-muted-foreground">No weighted sets in the last {WEEKS} weeks</p>
          )}
        </section>

        <section>
          <h2 className="display text-4xl">Last 7 days</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {ranked.length ? "Stronger colour means more sets" : "Nothing logged in the last 7 days"}
          </p>
          <BodyMap load={muscleLoad(recent)} label="Muscles trained in the last 7 days" className="panel mt-4 h-80 gap-4 py-6 2xl:h-[26rem]" />
          <ul className="mt-5 divide-y border-t">
            {ranked.map(([g, n]) => (
              <li key={g} className="flex items-baseline justify-between py-2 text-sm">
                {GROUP_LABEL[g]} <span className="num text-base leading-none">{n} sets</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <div className="pb-3">
          <h2 className="display text-4xl">By exercise</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            With weights this is your estimated one-rep max. Without weights it is your best set of reps or seconds.
          </p>
        </div>
        <ul className="grid items-start gap-3 lg:grid-cols-2 2xl:grid-cols-3">
          {all.map((ex) => {
            const last = ex.points.at(-1)!;
            const unit = ex.weighted ? " kg" : "";
            const diff = Math.round((metric(last, ex.weighted) - metric(ex.points[0], ex.weighted)) * 10) / 10;
            return (
              <li key={ex.exerciseId} className="card">
                <details className="group">
                  <summary className="flex list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{ex.name}</span>
                      <span className="block text-sm text-muted-foreground">
                        {ex.points.length} {ex.points.length === 1 ? "session" : "sessions"}
                        {ex.bestDate === last.date && ex.points.length > 1 ? ", best yet last time" : ""}
                      </span>
                    </span>
                    {ex.points.length > 1 && (
                      <Sparkline values={ex.points.map((p) => metric(p, ex.weighted))} className="hidden h-8 w-24 text-foreground/60 min-[420px]:block" />
                    )}
                    <span className="w-20 shrink-0 text-right">
                      <span className="num block text-xl leading-tight">
                        {metric(last, ex.weighted)}
                        {unit}
                      </span>
                      <span className={`block text-xs ${diff > 0 ? "text-success" : "text-muted-foreground"}`}>
                        {ex.points.length < 2 ? "first time" : diff === 0 ? "no change" : `${diff > 0 ? "+" : "−"}${Math.abs(diff)}${unit}`}
                      </span>
                    </span>
                    <ChevronDown className="size-[18px] shrink-0 text-muted-foreground transition-transform group-open:rotate-180" strokeWidth={1.75} />
                  </summary>
                  <div className="space-y-5 px-4 pt-2 pb-5">
                    {ex.points.length > 1 && (
                      <TrendChart
                        heightClass="h-32"
                        points={ex.points.map((p) => ({
                          label: dFmt.format(new Date(p.date)),
                          value: metric(p, ex.weighted),
                          text: `${metric(p, ex.weighted)}${unit}`,
                        }))}
                      />
                    )}
                    <table className="w-full text-sm">
                      <thead className="text-left text-muted-foreground">
                        <tr className="border-b">
                          <th className="py-2 font-normal">Date</th>
                          <th className="py-2 text-right font-normal">Best set</th>
                          <th className="py-2 text-right font-normal">Sets</th>
                          <th className="py-2 text-right font-normal">{ex.weighted ? "Total kg" : "Total"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {[...ex.points].reverse().slice(0, 8).map((p) => (
                          <tr key={p.date}>
                            <td className="py-2">{dFmt.format(new Date(p.date))}</td>
                            <td className="py-2 text-right">{ex.weighted ? `${p.topWeight} × ${p.topReps}` : p.topReps}</td>
                            <td className="py-2 text-right">{p.sets}</td>
                            <td className="py-2 text-right">{p.volume.toLocaleString("en-US")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
