"use client";

import { useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { MuscleTile } from "@/components/body-map";
import { OptionSelect } from "@/components/option-select";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/sheet";
import {
  alternativesFor,
  EQUIPMENT_LABEL,
  GROUP_LABEL,
  LIBRARY,
  LIBRARY_BY_NAME,
  type Equipment,
  type Group,
  type LibraryExercise,
} from "@/lib/library";

const GROUPS = Object.keys(GROUP_LABEL) as Group[];
const EQUIPMENT = Object.keys(EQUIPMENT_LABEL) as Equipment[];

/** Pick any exercise from the library. Similar ones come first when swapping. */
export function ExercisePicker({
  swapFor,
  original,
  inWorkout,
  cat,
  alwaysLabel,
  description,
  onPick,
  onClose,
}: {
  /** Name of the exercise being replaced, or null when adding one. */
  swapFor: string | null;
  /** What the program had here, if it was already swapped. */
  original: string | null;
  inWorkout: Set<string>;
  cat: string;
  alwaysLabel: string | null;
  description?: string;
  onPick: (name: string, always: boolean) => Promise<boolean>;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<Group | "">("");
  const [equip, setEquip] = useState<Equipment | "">("");
  const [always, setAlways] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const words = q.toLowerCase().split(/[\s-]+/).filter(Boolean);
  const filtering = words.length > 0 || group !== "" || equip !== "";

  const similar = useMemo(() => {
    if (!swapFor) return [];
    const names = [original, ...alternativesFor(swapFor), ...(original ? alternativesFor(original) : [])];
    return [...new Set(names)]
      .filter((n): n is string => !!n && n !== swapFor)
      .flatMap((n) => LIBRARY_BY_NAME.get(n) ?? []);
  }, [swapFor, original]);

  const matches = LIBRARY.filter((e) => {
    if (group && e.group !== group) return false;
    if (equip && e.equipment !== equip) return false;
    const text = `${e.name} ${e.muscles} ${EQUIPMENT_LABEL[e.equipment]}`.toLowerCase().replace(/-/g, " ");
    return words.every((w) => text.includes(w));
  });

  async function pick(name: string) {
    if (busy) return;
    setBusy(name);
    const ok = await onPick(name, always);
    setBusy(null);
    if (ok) onClose();
  }

  const row = (e: LibraryExercise) => {
    const taken = inWorkout.has(e.name);
    return (
      <li key={e.name}>
        <button
          type="button"
          disabled={taken || busy !== null}
          onClick={() => pick(e.name)}
          className="flex w-full items-center gap-3 rounded-lg py-2 text-left transition-colors enabled:hover:bg-muted disabled:opacity-50"
        >
          <MuscleTile name={e.name} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{e.name}</span>
            <span className="block truncate text-sm text-muted-foreground">
              {taken ? "Already in this workout" : e.muscles}
            </span>
          </span>
          {busy === e.name ? (
            <Loader2 className="mr-2 size-5 shrink-0 animate-spin" strokeWidth={1.75} aria-label="Swapping" />
          ) : (
            <span className="mr-2 shrink-0 text-xs text-muted-foreground">{EQUIPMENT_LABEL[e.equipment]}</span>
          )}
        </button>
      </li>
    );
  };

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && !busy && onClose()}
      cat={cat}
      tall
      title={swapFor ? `Swap ${swapFor}` : "Add an exercise"}
      description={description ?? (swapFor ? "Sets you already logged are kept" : undefined)}
      footer={
        alwaysLabel ? (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <Checkbox checked={always} onCheckedChange={setAlways} className="size-5" />
            {alwaysLabel}
          </label>
        ) : undefined
      }
    >
      <div className="sticky top-0 z-10 -mx-5 space-y-3 bg-popover px-5 pb-3">
        <label className="flex h-12 items-center gap-3 rounded-lg bg-muted px-4 focus-within:outline-2 focus-within:outline-foreground">
          <Search className="size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            aria-label="Search exercises"
            className="h-full flex-1 border-0 bg-transparent px-0 text-base focus-visible:ring-0 md:text-base dark:bg-transparent"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <OptionSelect value={group || "all"} onChange={(v) => setGroup(v === "all" ? "" : (v as Group))} label="Muscle group" options={[{ value: "all", label: "All muscles" }, ...GROUPS.map((g) => ({ value: g, label: GROUP_LABEL[g] }))]} className="w-full" />
          <OptionSelect value={equip || "all"} onChange={(v) => setEquip(v === "all" ? "" : (v as Equipment))} label="Equipment" options={[{ value: "all", label: "All equipment" }, ...EQUIPMENT.map((k) => ({ value: k, label: EQUIPMENT_LABEL[k] }))]} className="w-full" />
        </div>
      </div>

      {!filtering && similar.length > 0 && (
        <>
          <h3 className="eyebrow pt-1 pb-1">Similar</h3>
          <ul>{similar.map(row)}</ul>
          <h3 className="eyebrow pt-5 pb-1">All exercises</h3>
        </>
      )}
      {matches.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">No exercise matches. Try another word or clear the filters.</p>
      ) : (
        <ul>{matches.filter((e) => e.name !== swapFor && (filtering || !similar.includes(e))).map(row)}</ul>
      )}
    </Sheet>
  );
}
