import { HistoryList, type HistoryItem } from "@/components/history-list";
import { PageHeader } from "@/components/page-header";
import { db } from "@/lib/db";
import { isoLocal } from "@/lib/schedule";
import { dayLabel } from "@/lib/programs";

export const dynamic = "force-dynamic";
export const metadata = { title: "History" };

const month = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

export default async function HistoryPage() {
  const [sessions, treadmills] = await Promise.all([
    db.workoutSession.findMany({
      where: { OR: [{ finishedAt: { not: null } }, { setLogs: { some: { done: true } } }] },
      orderBy: { date: "desc" },
      take: 120,
      include: { day: true, setLogs: { where: { done: true } } },
    }),
    db.treadmillSession.findMany({ where: { finishedAt: { not: null } }, orderBy: { date: "desc" }, take: 120 }),
  ]);

  const items: HistoryItem[] = [
    ...sessions.map((s) => ({
      kind: "workout" as const,
      id: s.id,
      at: s.date.getTime(),
      iso: isoLocal(s.date),
      month: month.format(s.date),
      day: day.format(s.date),
      label: dayLabel(s.day.key, s.day.label),
      category: s.day.category,
      sets: s.setLogs.length,
      volume: s.setLogs.reduce((a, l) => a + (l.weightKg ?? 0) * (l.reps ?? 0), 0),
      finished: !!s.finishedAt,
    })),
    ...treadmills.map((t) => ({
      kind: "treadmill" as const,
      id: t.id,
      at: t.date.getTime(),
      iso: isoLocal(t.date),
      month: month.format(t.date),
      day: day.format(t.date),
      incline: t.incline,
      speed: t.speed,
      minutes: t.minutes,
      distanceKm: t.distanceKm,
    })),
  ].sort((a, b) => b.at - a.at);

  return (
    <div className="space-y-8">
      <PageHeader title="History">Open a workout to correct its sets</PageHeader>
      <HistoryList items={items} today={isoLocal(new Date())} />
    </div>
  );
}
