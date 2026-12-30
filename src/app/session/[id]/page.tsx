import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { WorkoutPlayer } from "@/components/workout/player";
import { PAIRS_COOKIE, readPairs } from "@/lib/pairs";
import { BAR_COOKIE, readBar } from "@/lib/plates";
import { programForDay } from "@/lib/programs";
import { buildSessionView } from "@/lib/session-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit workout" };

const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

export default async function SessionEditPage({ params }: PageProps<"/session/[id]">) {
  const { id } = await params;
  const view = await buildSessionView(id);
  if (!view) notFound();
  const jar = await cookies();
  return (
    <WorkoutPlayer
      key={id}
      editing
      sessionId={id}
      title={`${view.label}, ${fmt.format(view.session.date)}`}
      category={view.day.category}
      startedAt={view.session.date.toISOString()}
      finishedAt={view.session.finishedAt?.toISOString() ?? null}
      initialSlots={view.slots}
      initialBar={readBar(jar.get(BAR_COOKIE)?.value)}
      initialPairs={readPairs(jar.get(PAIRS_COOKIE)?.value, programForDay(view.day.key)?.id)}
      deload={view.deload}
    />
  );
}
