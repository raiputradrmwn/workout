import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { WorkoutPlayer } from "@/components/workout/player";
import { db } from "@/lib/db";
import { getOrCreateSession } from "@/lib/actions";
import { BAR_COOKIE, readBar } from "@/lib/plates";
import { ensureProgramDays } from "@/lib/program-state";
import { PROGRAMS } from "@/lib/programs";
import { buildSessionView } from "@/lib/session-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Workout" };

export default async function WorkoutPage({ params }: PageProps<"/workout/[dayKey]">) {
  const { dayKey } = await params;
  const program = PROGRAMS.find((p) => p.days.some((d) => d.key === dayKey));
  if (program) await ensureProgramDays(program);
  else if (!(await db.workoutDay.findUnique({ where: { key: dayKey }, select: { id: true } }))) notFound();

  const view = await buildSessionView(await getOrCreateSession(dayKey));
  if (!view) notFound();
  return (
    <WorkoutPlayer
      key={view.session.id}
      sessionId={view.session.id}
      title={view.label}
      category={view.day.category}
      startedAt={view.session.date.toISOString()}
      finishedAt={view.session.finishedAt?.toISOString() ?? null}
      initialSlots={view.slots}
      initialBar={readBar((await cookies()).get(BAR_COOKIE)?.value)}
      deload={view.deload}
    />
  );
}
