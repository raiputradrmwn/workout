"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { MuscleTile } from "@/components/body-map";
import { ExerciseVideo } from "@/components/exercise-media";
import { OptionSelect } from "@/components/option-select";
import { Button } from "@/components/ui/button";
import { MusclePicker } from "@/components/muscle-picker";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/sheet";
import { useWide } from "@/lib/use-wide";
import { alternativesFor, EQUIPMENT_LABEL, GROUP_LABEL, LIBRARY, LIBRARY_BY_NAME, type Equipment, type Group } from "@/lib/library";

const groups = Object.keys(GROUP_LABEL) as Group[];
const equipments = Object.keys(EQUIPMENT_LABEL) as Equipment[];

export function ExerciseLibrary({ usedNames }: { usedNames: string[] }) {
  const [group, setGroup] = useState<Group | null>(null);
  const [equip, setEquip] = useState<Equipment | "">("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const wide = useWide();
  const shown = open ?? (wide ? "Barbell Bench Press" : null);
  const used = new Set(usedNames);

  const words = q.toLowerCase().split(/[\s-]+/).filter(Boolean);
  const list = LIBRARY.filter(
    (e) =>
      (!group || e.group === group) &&
      (!equip || e.equipment === equip) &&
      words.every((w) => `${e.name} ${e.muscles}`.toLowerCase().replace(/-/g, " ").includes(w)),
  );
  const e = shown ? LIBRARY_BY_NAME.get(shown) : undefined;
  const similar = shown ? alternativesFor(shown).filter((n) => n !== shown) : [];

  const detail = e && (
    <div key={e.name}>
            <ExerciseVideo name={e.name} className="rounded-xl" />
            <h3 className="mt-5 font-semibold">How to do it</h3>
            <ol className="mt-2 list-decimal space-y-2 pl-5 leading-relaxed marker:text-muted-foreground">
              {e.cues.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ol>
            {e.avoid && (
              <p className="mt-3 leading-relaxed">
                <span className="font-semibold">Avoid:</span> {e.avoid}
              </p>
            )}
            {similar.length > 0 && (
              <>
                <h3 className="mt-6 font-semibold">Similar</h3>
                <ul className="mt-1">
                  {similar.map((n) => (
                    <li key={n}>
                      <button type="button" onClick={() => setOpen(n)} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-muted">
                        <MuscleTile name={n} />
                        <span className="min-w-0 truncate text-sm font-medium">{n}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] xl:grid-cols-[17rem_minmax(0,1fr)_28rem] 2xl:grid-cols-[22rem_minmax(0,1fr)_34rem]">
      <div className="lg:col-span-2 xl:sticky xl:top-8 xl:col-span-1">
        <MusclePicker value={group} onPick={setGroup} className="mb-5 h-60 gap-4 xl:h-80 2xl:h-[26rem]" />
      <div className="space-y-3">
        <div className="flex gap-2 xl:flex-col">
          <label className="card flex h-12 min-w-0 flex-1 items-center gap-3 px-4 xl:flex-none focus-within:outline-2 focus-within:outline-foreground">
            <Search className="size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.75} />
            <Input
              type="search"
              value={q}
              onChange={(ev) => setQ(ev.target.value)}
              placeholder="Search"
              aria-label="Search exercises"
              className="h-full flex-1 border-0 bg-transparent px-0 text-base focus-visible:ring-0 md:text-base dark:bg-transparent"
            />
          </label>
          <OptionSelect value={equip || "all"} onChange={(v) => setEquip(v === "all" ? "" : (v as Equipment))} label="Equipment" options={[{ value: "all", label: "All equipment" }, ...equipments.map((k) => ({ value: k, label: EQUIPMENT_LABEL[k] }))]} className="h-12 w-40 data-[size=default]:h-12 xl:w-full" />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Button type="button" aria-pressed={!group} onClick={() => setGroup(null)} variant={group ? "secondary" : "default"} size="tap">
            All
          </Button>
          {groups.map((g) => (
            <Button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(group === g ? null : g)} variant={group === g ? "default" : "secondary"} size="tap">
              {GROUP_LABEL[g]}
            </Button>
          ))}
        </div>
      </div>

      </div>

      <div className="space-y-10">
      {list.length === 0 && <p className="text-muted-foreground">No exercise matches. Try another word or clear the filters.</p>}

      {groups.map((g) => {
        const items = list.filter((x) => x.group === g);
        if (!items.length) return null;
        return (
          <section key={g}>
            <h2 className="display mb-3 flex items-baseline justify-between text-3xl">
              {GROUP_LABEL[g]} <span className="text-sm font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <ul className="grid gap-x-10 border-t sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
              {items.map((x) => (
                <li key={x.name} className="border-b">
                  <button type="button" onClick={() => setOpen(x.name)} className={`group flex w-full items-center gap-4 rounded-lg py-3 text-left ${wide && shown === x.name ? "bg-muted" : ""}`}>
                    <MuscleTile name={x.name} />
                    <span className="min-w-0">
                    <span className="block leading-snug font-medium group-hover:underline">{x.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {EQUIPMENT_LABEL[x.equipment]}
                      {used.has(x.name) && ", logged"}
                    </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      </div>

      {wide ? (
        <aside aria-label="Exercise" className="card sticky top-8 max-h-[calc(100dvh-4rem)] overflow-y-auto p-5">
          {e ? (
            <>
              <h2 className="display text-4xl">{e.name}</h2>
              <p className="mt-1 mb-4 text-muted-foreground">{e.muscles}</p>
              {detail}
            </>
          ) : (
            <p className="py-20 text-center text-muted-foreground">Pick an exercise to see its video and steps</p>
          )}
        </aside>
      ) : (
        <Sheet open={!!e} onOpenChange={(o) => !o && setOpen(null)} title={e?.name ?? ""} description={e?.muscles} tall>
          {detail}
        </Sheet>
      )}
    </div>
  );
}
