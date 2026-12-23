"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { BodyMap } from "@/components/body-map";
import { cookieName, DEFAULT_PREFS, PREF_KEYS, PREF_OPTIONS, type PrefKey, type Prefs } from "@/lib/prefs";

function apply(k: PrefKey, v: string) {
  document.documentElement.dataset[k] = v;
  document.cookie = `${cookieName(k)}=${v}; path=/; max-age=63072000; samesite=lax`;
}

const ROWS: [PrefKey, string][] = [
  ["mode", "Mode"],
  ["style", "Shape"],
  ["font", "Title font"],
  ["size", "Text size"],
  ["motion", "Motion"],
];

export function Customizer({ initial }: { initial: Prefs }) {
  const [p, setP] = useState<Prefs>(initial);
  function pick(k: PrefKey, v: string) {
    apply(k, v);
    setP((s) => ({ ...s, [k]: v }));
  }
  function reset() {
    for (const k of PREF_KEYS) apply(k, DEFAULT_PREFS[k]);
    setP(DEFAULT_PREFS);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="card divide-y">
        <fieldset className="p-5">
          <legend className="float-left mb-3 font-medium">Colour</legend>
          <div className="clear-both flex flex-wrap gap-3">
            {PREF_OPTIONS.accent.map((o) => {
              const on = o.id === p.accent;
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={o.label}
                  title={o.label}
                  onClick={() => pick("accent", o.id)}
                  className={`grid size-11 place-items-center rounded-full ${on ? "outline-2 outline-offset-2 outline-foreground" : ""}`}
                  style={{ background: o.color }}
                >
                  {on && <Check className="size-5 text-[#141414]" strokeWidth={2.5} />}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {p.accent === "plate" ? "Push is red, pull is blue, legs are yellow, like Olympic plates" : PREF_OPTIONS.accent.find((o) => o.id === p.accent)?.label}
          </p>
        </fieldset>
        {ROWS.map(([k, label]) => (
          <fieldset key={k} className="p-5">
            <legend className="float-left mb-3 font-medium">{label}</legend>
            <div className="clear-both flex flex-wrap gap-2">
              {PREF_OPTIONS[k].map((o) => {
                const on = o.id === p[k];
                return (
                  <Button
                    key={o.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(k, o.id)}
                    variant={on ? "default" : "secondary"}
                    size="tap"
                    style={"sample" in o ? { fontFamily: o.sample as string, fontSize: "1.0625rem" } : undefined}
                  >
                    {o.label}
                  </Button>
                );
              })}
            </div>
          </fieldset>
        ))}
        <div className="p-5">
          <Button type="button" onClick={reset} variant="ghost" size="tap" className="px-3 text-muted-foreground hover:text-foreground">
            <RotateCcw className="size-[18px]" strokeWidth={1.75} /> Reset to default
          </Button>
        </div>
      </div>

      <aside aria-label="Preview" className="space-y-3 lg:sticky lg:top-20">
        {(
          [
            ["PUSH", "Push", ["front-chest", "front-deltoids", "back-triceps"]],
            ["PULL", "Pull", ["back-lats", "back-upper-back", "front-biceps"]],
            ["LEGS", "Legs", ["front-quadriceps", "back-hamstring", "back-gluteal"]],
          ] as const
        ).map(([cat, name, on]) => (
          <div key={cat} data-cat={cat} className="card p-5">
            <div className="flex items-center gap-4">
              <p className="display flex-1 text-3xl">{name}</p>
              <span className="rounded-lg bg-volt px-4 py-2 text-sm font-semibold">Start</span>
            </div>
            <BodyMap load={Object.fromEntries(on.map((s) => [s, 1]))} label={`${name} muscles`} className="mt-4 h-36 gap-2" />
          </div>
        ))}
      </aside>
    </div>
  );
}
