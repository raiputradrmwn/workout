import { PageHeader } from "@/components/page-header";
import { TreadmillTimer } from "@/components/treadmill-timer";
import { db } from "@/lib/db";
import { treadmillSuggestion } from "@/lib/actions";
import { isoLocal } from "@/lib/schedule";

export const dynamic = "force-dynamic";
export const metadata = { title: "Treadmill" };

export default async function TreadmillPage() {
  const since = new Date(Date.now() - 45 * 86400000);
  const [recent, suggestion] = await Promise.all([
    db.treadmillSession.findMany({ where: { date: { gte: since } }, orderBy: { date: "desc" }, take: 60 }),
    treadmillSuggestion(),
  ]);
  return (
    <div className="space-y-6" data-cat="CARDIO">
      <PageHeader title="Treadmill">{suggestion.note}</PageHeader>
      <TreadmillTimer
        suggestion={suggestion}
        todayISO={isoLocal(new Date())}
        recent={recent.map((s) => ({
          dateISO: isoLocal(s.date),
          incline: s.incline,
          speed: s.speed,
          minutes: s.minutes,
          distanceKm: s.distanceKm,
          finished: !!s.finishedAt,
        }))}
      />
    </div>
  );
}
