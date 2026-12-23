"use client";

import { OptionSelect } from "@/components/option-select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { savePlan } from "@/lib/actions";
import { MAX_BLOCKS, planWeeks, type Block, type BlockPlan } from "@/lib/block-plan";
import { PROGRAMS } from "@/lib/programs";

const dFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const EXAMPLE: Block[] = [
  { programId: "ppl", weeks: 4, deload: true },
  { programId: "upper-lower", weeks: 4, deload: true },
  { programId: "strength-5x5", weeks: 4, deload: true },
];

export function BlockPlanner({
  initial,
  thisMonday,
  nextMonday,
  todayMonday,
}: {
  initial: BlockPlan | null;
  thisMonday: string;
  nextMonday: string;
  todayMonday: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [startISO, setStartISO] = useState(initial?.start ?? thisMonday);
  const [blocks, setBlocks] = useState<Block[]>(initial?.blocks ?? EXAMPLE);
  const dirty = JSON.stringify({ s: startISO, b: blocks }) !== JSON.stringify({ s: initial?.start, b: initial?.blocks });

  const weeks = useMemo(() => planWeeks({ start: startISO, blocks }), [startISO, blocks]);

  const set = (i: number, patch: Partial<Block>) =>
    setBlocks((bs) => bs.map((b, k) => (k === i ? { ...b, ...patch } : b)));
  const move = (i: number, d: -1 | 1) =>
    setBlocks((bs) => {
      const j = i + d;
      if (j < 0 || j >= bs.length) return bs;
      const n = [...bs];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  function store(plan: BlockPlan | null, done: string) {
    start(async () => {
      try {
        await savePlan(plan);
        if (!plan) setBlocks(EXAMPLE);
        toast.success(done);
        router.refresh();
      } catch {
        toast.error("Couldn't save the plan", { description: "Check your connection and try again" });
      }
    });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="card">
        <div className="flex flex-wrap items-center gap-2 border-b p-5">
          <span className="mr-2 font-medium">Start</span>
          {[
            [thisMonday, "This week"],
            [nextMonday, "Next week"],
            ...(startISO !== thisMonday && startISO !== nextMonday ? [[startISO, "Started"]] : []),
          ].map(([iso, label]) => (
            <Button
              key={iso}
              type="button"
              aria-pressed={startISO === iso}
              onClick={() => setStartISO(iso)}
              variant={startISO === iso ? "default" : "secondary"}
              size="tap"
            >
              {label}, {dFmt.format(parse(iso))}
            </Button>
          ))}
        </div>

        <ol className="divide-y">
          {blocks.map((b, i) => (
            <li key={i} className="p-5">
              <div className="flex items-center gap-1">
                <OptionSelect value={b.programId} onChange={(v) => set(i, { programId: v })} label={`Program for block ${i + 1}`} options={PROGRAMS.map((p) => ({ value: p.id, label: p.name }))} className="flex-1 text-base font-medium" />
                <Button type="button" aria-label={`Move block ${i + 1} up`} onClick={() => move(i, -1)} disabled={i === 0} variant="ghost" size="icon-tap">
                  <ArrowUp className="size-[18px]" strokeWidth={1.75} />
                </Button>
                <Button type="button" aria-label={`Move block ${i + 1} down`} onClick={() => move(i, 1)} disabled={i === blocks.length - 1} variant="ghost" size="icon-tap">
                  <ArrowDown className="size-[18px]" strokeWidth={1.75} />
                </Button>
                <Button type="button" aria-label={`Delete block ${i + 1}`} onClick={() => setBlocks((bs) => bs.filter((_, k) => k !== i))} disabled={blocks.length === 1} variant="ghost" size="icon-tap">
                  <Trash2 className="size-[18px]" strokeWidth={1.75} />
                </Button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <div className="flex items-center rounded-lg bg-muted" role="group" aria-label={`Length of block ${i + 1}`}>
                  <Button type="button" aria-label="One week less" onClick={() => set(i, { weeks: Math.max(1, b.weeks - 1) })} variant="ghost" size="icon-tap" className="text-lg">
                    −
                  </Button>
                  <span className="w-16 text-center">
                    {b.weeks} {b.weeks === 1 ? "week" : "weeks"}
                  </span>
                  <Button type="button" aria-label="One week more" onClick={() => set(i, { weeks: Math.min(12, b.weeks + 1) })} variant="ghost" size="icon-tap" className="text-lg">
                    +
                  </Button>
                </div>
                <label className="flex min-h-11 cursor-pointer items-center gap-2">
                  <Checkbox checked={b.deload} onCheckedChange={(v) => set(i, { deload: v })} className="size-5" />
                  then a deload week
                </label>
              </div>
            </li>
          ))}
        </ol>

        <div className="space-y-4 border-t p-5">
          <Button
            type="button"
            onClick={() => setBlocks((bs) => [...bs, { programId: "ppl", weeks: 4, deload: true }])}
            disabled={blocks.length >= MAX_BLOCKS}
            variant="secondary" size="tap"
          >
            <Plus className="size-[18px]" strokeWidth={1.75} /> Add a block
          </Button>
          {blocks.some((b) => b.weeks < 3) && (
            <p className="text-sm text-muted-foreground">
              Blocks under 3 weeks are hard to measure, because the weights barely have time to go up. 3 to 6 weeks works better.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              onClick={() => store({ start: startISO, blocks }, "Plan saved")}
              disabled={pending || !dirty}
              size="touch" className="px-6 font-semibold"
            >
              {initial ? "Save changes" : "Start this plan"}
            </Button>
            {initial && (
              <Button
                type="button"
                onClick={() => store(null, "Plan deleted. You're back on one program")}
                disabled={pending}
                variant="ghost" size="touch" className="text-muted-foreground hover:text-foreground"
              >
                Delete plan
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold">
          {weeks.length} {weeks.length === 1 ? "week" : "weeks"}
        </h3>
        <ol className="mt-2 divide-y">
          {weeks.map((w) => (
            <li key={w.monday} className={`flex items-baseline gap-4 py-2.5 text-sm ${w.monday < todayMonday ? "opacity-50" : ""}`}>
              <span className="w-14 shrink-0 text-muted-foreground">{dFmt.format(parse(w.monday))}</span>
              <span className={`min-w-0 flex-1 truncate ${w.monday === todayMonday ? "font-semibold" : ""}`}>
                {w.program.name}
                {w.deload ? ", deload" : ""}
              </span>
              <span className="shrink-0 text-muted-foreground">{w.monday === todayMonday ? "Now" : `${w.weekInBlock}/${w.blockWeeks}`}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-muted-foreground">After the last block its program keeps running until you change the plan.</p>
      </div>
    </div>
  );
}
