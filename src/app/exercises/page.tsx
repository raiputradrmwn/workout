import { ExerciseLibrary } from "@/components/exercise-library";
import { PageHeader } from "@/components/page-header";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Exercises" };

export default async function LibraryPage() {
  const logged = await db.exercise.findMany({
    where: { setLogs: { some: { done: true } } },
    select: { name: true },
  });
  return (
    <div className="space-y-6">
      <PageHeader title="Exercises" />
      <ExerciseLibrary usedNames={logged.map((l) => l.name)} />
    </div>
  );
}
