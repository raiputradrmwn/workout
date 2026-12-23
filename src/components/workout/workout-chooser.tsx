"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Sheet } from "@/components/sheet";
import { pickToday } from "@/lib/actions";
import { PROGRAMS } from "@/lib/programs";

/** Do any workout from any program today. The program itself does not change. */
export function WorkoutChooser({
  current,
  scheduled,
  activeId,
  className,
}: {
  current: string | null;
  scheduled: string | null;
  activeId: string;
  className: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [, start] = useTransition();
  const programs = [...PROGRAMS].sort((a, b) => Number(b.id === activeId) - Number(a.id === activeId));

  function pick(key: string) {
    setBusy(key);
    start(async () => {
      try {
        await pickToday(key === scheduled ? null : key);
        setOpen(false);
        router.refresh();
      } catch {
        toast.error("Couldn't change today's workout", { description: "Check your connection and try again" });
      } finally {
        setBusy(null);
      }
    });
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        Change workout
      </button>
      <Sheet open={open} onOpenChange={setOpen} title="What are you training today?" description="Only for today. Your program stays the same" tall>
        <div className="space-y-6">
          {programs.map((p) => (
            <section key={p.id}>
              <h3 className="eyebrow pb-1">{p.name}</h3>
              <ul>
                {p.days.map((d) => {
                  const [name, focus] = d.label.split(" - ");
                  const on = d.key === current;
                  return (
                    <li key={d.key} data-cat={d.category}>
                      <button
                        type="button"
                        disabled={busy !== null}
                        aria-pressed={on}
                        onClick={() => pick(d.key)}
                        className={`-mx-2 flex min-h-14 w-[calc(100%+1rem)] items-center gap-4 rounded-lg px-2 text-left transition-colors hover:bg-muted ${on ? "bg-muted" : ""}`}
                      >
                        <span className="h-8 w-1.5 shrink-0 rounded-full bg-volt" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">{name}</span>
                          <span className="block truncate text-sm text-muted-foreground">
                            {focus ? `${focus}, ` : ""}
                            {d.items.length} exercises
                            {d.key === scheduled ? ", scheduled today" : ""}
                          </span>
                        </span>
                        {busy === d.key ? (
                          <Loader2 className="size-5 animate-spin" strokeWidth={1.75} aria-label="Changing" />
                        ) : (
                          on && <Check className="size-5" strokeWidth={2} aria-label="Picked" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </Sheet>
    </>
  );
}
