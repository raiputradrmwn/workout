"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { MonthCalendar, type DayMark } from "@/components/history-calendar";
import { Sheet } from "@/components/sheet";
import { deleteTreadmill, deleteWorkoutSession, updateTreadmill } from "@/lib/actions";
import { parseNum } from "@/lib/progression";

type Base = { id: string; at: number; iso: string; month: string; day: string };
export type WorkoutItem = Base & {
  kind: "workout";
  label: string;
  category: string;
  sets: number;
  volume: number;
  finished: boolean;
};
export type TreadmillItem = Base & {
  kind: "treadmill";
  incline: number;
  speed: number;
  minutes: number;
  distanceKm: number | null;
};
export type HistoryItem = WorkoutItem | TreadmillItem;

export function HistoryList({ items, today }: { items: HistoryItem[]; today: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [removing, setRemoving] = useState<HistoryItem | null>(null);
  const [editing, setEditing] = useState<TreadmillItem | null>(null);

  function remove(it: HistoryItem) {
    start(async () => {
      try {
        await (it.kind === "workout" ? deleteWorkoutSession(it.id) : deleteTreadmill(it.id));
        setRemoving(null);
        toast.success("Deleted");
        router.refresh();
      } catch {
        toast.error("Couldn't delete it", { description: "Check your connection and try again" });
      }
    });
  }

  if (items.length === 0)
    return (
      <p className="text-muted-foreground">
        Nothing here yet. <Link href="/" className="text-foreground underline underline-offset-4">Open today&apos;s workout</Link>
      </p>
    );

  const months = [...new Set(items.map((i) => i.month))];
  return (
    <div className="space-y-14">
      {months.map((m) => {
        const list = items.filter((i) => i.month === m);
        const w = list.filter((i) => i.kind === "workout").length;
        const [y, mo] = list[0].iso.split("-").map(Number);
        const marks: Record<number, DayMark> = {};
        for (const it of [...list].sort((a, b) => Number(a.kind === "workout") - Number(b.kind === "workout")))
          marks[Number(it.iso.slice(8))] =
            it.kind === "workout" ? { category: it.category, label: it.label, href: `/session/${it.id}` } : { category: "CARDIO", label: "Treadmill" };
        const kg = list.reduce((a, i) => a + (i.kind === "workout" ? i.volume : 0), 0);
        return (
          <section key={m} className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(20rem,28rem)_minmax(0,1fr)] lg:gap-12">
            <div className="lg:sticky lg:top-8">
              <h2 className="display text-4xl">{m}</h2>
              <p className="mt-1 mb-5 text-muted-foreground">
                {w} {w === 1 ? "workout" : "workouts"}, {list.length - w} treadmill, {Math.round(kg).toLocaleString("en-US")} kg lifted
              </p>
              <MonthCalendar year={y} month={mo - 1} marks={marks} today={today.startsWith(list[0].iso.slice(0, 7)) ? Number(today.slice(8)) : undefined} />
            </div>
            <ul className="card divide-y overflow-hidden">
              {list.map((it) => {
                const body = (
                  <>
                    <span className="h-9 w-1.5 shrink-0 rounded-full bg-volt" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{it.kind === "workout" ? it.label : "Treadmill"}</span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {it.day}
                        {it.kind === "workout"
                          ? `, ${it.sets} ${it.sets === 1 ? "set" : "sets"}${it.volume ? `, ${Math.round(it.volume).toLocaleString("en-US")} kg` : ""}${it.finished ? "" : ", not finished"}`
                          : `, ${it.minutes} min, incline ${it.incline}, ${it.speed} km/h${it.distanceKm ? `, ${it.distanceKm} km` : ""}`}
                      </span>
                    </span>
                    <ChevronRight className="size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.75} />
                  </>
                );
                const cls = "flex min-w-0 flex-1 items-center gap-4 py-3 pl-5 text-left";
                return (
                  <li key={it.id} data-cat={it.kind === "workout" ? it.category : "CARDIO"} className="flex items-center transition-colors hover:bg-muted">
                    {it.kind === "workout" ? (
                      <Link href={`/session/${it.id}`} className={cls}>
                        {body}
                      </Link>
                    ) : (
                      <button type="button" onClick={() => setEditing(it)} className={cls}>
                        {body}
                      </button>
                    )}
                    <Button
                      type="button"
                      onClick={() => setRemoving(it)}
                      aria-label={`Delete ${it.kind === "workout" ? it.label : "treadmill"}, ${it.day}`}
                      variant="ghost" size="icon-tap" className="mx-2 shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-[18px]" strokeWidth={1.75} />
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <Sheet
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={removing?.kind === "workout" ? `Delete ${removing.label}?` : "Delete this treadmill session?"}
        description={removing ? `${removing.day}${removing.kind === "workout" ? `, with its ${removing.sets} ${removing.sets === 1 ? "set" : "sets"}` : ""}. This can't be undone` : undefined}
        footer={
          <div className="flex gap-2">
            <Button type="button" onClick={() => setRemoving(null)} variant="secondary" size="touch" className="flex-1">
              Keep it
            </Button>
            <Button type="button" disabled={pending} onClick={() => removing && remove(removing)} variant="danger" size="touch" className="flex-1">
              Delete
            </Button>
          </div>
        }
      >
        <span />
      </Sheet>
      {editing && (
        <TreadmillEdit
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function TreadmillEdit({ item, onClose, onSaved }: { item: TreadmillItem; onClose: () => void; onSaved: () => void }) {
  const [v, setV] = useState({
    minutes: String(item.minutes),
    incline: String(item.incline),
    speed: String(item.speed),
    distanceKm: item.distanceKm != null ? String(item.distanceKm) : "",
  });
  const [pending, start] = useTransition();
  const fields = [
    ["minutes", "Minutes"],
    ["incline", "Incline"],
    ["speed", "Speed, km/h"],
    ["distanceKm", "Distance, km"],
  ] as const;

  function save() {
    start(async () => {
      try {
        await updateTreadmill(item.id, {
          incline: parseNum(v.incline) ?? item.incline,
          speed: parseNum(v.speed) ?? item.speed,
          minutes: Math.round(parseNum(v.minutes) ?? item.minutes),
          distanceKm: parseNum(v.distanceKm),
        });
        toast.success("Saved");
        onSaved();
      } catch {
        toast.error("Couldn't save", { description: "Check your connection and try again" });
      }
    });
  }

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      title="Edit treadmill"
      description={item.day}
      footer={
        <Button type="button" onClick={save} disabled={pending} size="touch" className="w-full font-semibold">
          Save
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {fields.map(([k, label]) => (
          <label key={k}>
            <span className="eyebrow">{label}</span>
            <Input
              inputMode="decimal"
              value={v[k]}
              onChange={(e) => setV((s) => ({ ...s, [k]: e.target.value }))}
              className="num mt-1.5 h-14 rounded-xl px-4 text-2xl md:text-2xl"
            />
          </label>
        ))}
      </div>
    </Sheet>
  );
}
