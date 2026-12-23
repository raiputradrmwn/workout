import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { WorkoutPlayer } from "@/components/workout/player";
import { BAR_COOKIE, readBar } from "@/lib/plates";
import { buildSessionView } from "@/lib/session-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit workout" };

const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

export default async function SessionEditPage({ params }: PageProps<"/session/[id]">) {
  const { id } = await params;
  const view = await buildSessionView(id);
  if (!view) notFound();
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
      initialBar={readBar((await cookies()).get(BAR_COOKIE)?.value)}
      deload={view.deload}
    />
  );
}
