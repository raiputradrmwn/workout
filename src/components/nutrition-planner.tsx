"use client";

import { OptionSelect } from "@/components/option-select";
import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  CARB_FOODS,
  FRUIT_FOODS,
  DAILY_TARGET,
  MEALS,
  OPTIONAL_ADDONS,
  PROTEIN_FOODS,
  resolveSlot,
  sumMacro,
  type Macro,
} from "@/lib/nutrition";

const KEY = "nutrisi-swaps-v1";
const r = (n: number) => Math.round(n);

export function NutritionPlanner() {
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setChoice(JSON.parse(raw));
    } catch {
      /* abaikan */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(choice));
    } catch {
      /* abaikan */
    }
  }, [choice, loaded]);

  const perMeal = useMemo(
    () =>
      MEALS.map((meal) => {
        // protein dari slot yang di-skip dibagi rata (proporsional) ke slot protein lain
        const pSlots = meal.slots.filter((s) => s.kind === "protein") as Extract<
          (typeof meal.slots)[number],
          { kind: "protein" }
        >[];
        const isSkip = (id: string) => choice[id] === "skip";
        const spare = pSlots
          .filter((s) => isSkip(s.id))
          .reduce((a, s) => a + s.targetP, 0);
        const baseSum = pSlots
          .filter((s) => !isSkip(s.id))
          .reduce((a, s) => a + s.targetP, 0);

        const rows = meal.slots.map((slot) => {
          let eff: number | undefined;
          if (slot.kind === "protein" && !isSkip(slot.id) && baseSum > 0) {
            eff = slot.targetP + spare * (slot.targetP / baseSum);
          }
          return resolveSlot(slot, choice[slot.id], eff);
        });
        return { meal, rows, total: sumMacro(rows.map((x) => x.macro)) };
      }),
    [choice],
  );

  const dayTotal: Macro = sumMacro(perMeal.map((m) => m.total));

  const totals = [
    ["kcal", dayTotal.kcal, DAILY_TARGET.kcal],
    ["g protein", dayTotal.p, DAILY_TARGET.p],
    ["g carbs", dayTotal.c, DAILY_TARGET.c],
  ] as const;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-2">
      <dl data-cat="CARDIO" className="panel grid grid-cols-3 gap-4 p-5 sm:p-8 xl:col-span-2">
        {totals.map(([label, val, target]) => (
          <div key={label}>
            <dd className="num text-4xl leading-none sm:text-7xl">{r(val).toLocaleString("en-US")}</dd>
            <dt className="mt-1.5 text-sm">{label}</dt>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-foreground/10">
              <span className="block h-full rounded-full bg-volt" style={{ width: `${Math.min(100, (val / target) * 100)}%` }} />
            </span>
            <p className="mt-1.5 text-xs">target {target.toLocaleString("en-US")}</p>
          </div>
        ))}
      </dl>

      {perMeal.map(({ meal, rows, total }) => (
        <section key={meal.id} className="card overflow-hidden">
          <div className="flex items-baseline justify-between gap-4 px-5 pt-5 pb-2">
            <h2 className="display text-3xl">
              {meal.name} <span className="font-sans text-sm font-normal text-muted-foreground">{meal.time}</span>
            </h2>
            <span className="text-sm text-muted-foreground">
              {r(total.kcal)} kcal, {r(total.p)} g protein
            </span>
          </div>
          <ul className="divide-y">
            {rows.map((row, i) => {
              const slot = meal.slots[i];
              const opts =
                slot.kind === "protein" ? PROTEIN_FOODS : slot.kind === "carb" ? CARB_FOODS : slot.kind === "fruit" ? FRUIT_FOODS : null;
              const off = row.foodId === "skip";
              return (
                <li key={row.slotId} className="flex items-center gap-4 px-5 py-3">
                  <div className={`min-w-0 flex-1 ${off ? "opacity-60" : ""}`}>
                    {opts ? (
                      <OptionSelect value={row.foodId} onChange={(v) => setChoice((c) => ({ ...c, [row.slotId]: v }))} label={`Food ${i + 1} in ${meal.name}`} options={[...opts.map((f) => ({ value: f.id, label: f.name })), { value: "skip", label: "Leave out" }]} className="w-full max-w-sm text-base font-medium" />
                    ) : (
                      <>
                        <p className="font-medium">{row.foodName}</p>
                        <p className="text-sm text-muted-foreground">{row.amount}</p>
                      </>
                    )}
                    {row.note && <p className="text-sm text-muted-foreground">{row.note}</p>}
                  </div>
                  <span className="shrink-0 text-right">
                    {opts && <span className="num block text-lg leading-tight">{row.amount}</span>}
                    <span className="block text-xs text-muted-foreground">
                      {r(row.macro.kcal)} kcal, {r(row.macro.p)} g
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section className="card p-5">
        <h2 className="font-semibold">Still hungry</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] marker:text-muted-foreground">
          {OPTIONAL_ADDONS.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>

      <Button
        type="button"
        onClick={() => setChoice({})}
        variant="ghost" size="tap" className="px-3 text-muted-foreground hover:text-foreground"
      >
        <RotateCcw className="size-[18px]" strokeWidth={1.75} /> Reset my swaps
      </Button>
    </div>
  );
}
