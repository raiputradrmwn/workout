"use client";

import { Button } from "@/components/ui/button";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { cookieName } from "@/lib/prefs";

/** Switches light and dark. The new theme opens as a circle from the button. */
export function ThemeToggle() {
  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const mode = root.dataset.mode;
    const dark = mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    const apply = () => {
      root.dataset.mode = next;
      document.cookie = `${cookieName("mode")}=${next}; path=/; max-age=63072000; samesite=lax`;
    };
    const calm = root.dataset.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !document.startViewTransition) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("theme-switch");
    const t = document.startViewTransition(() => flushSync(apply));
    void t.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          { duration: 420, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {});
    void t.finished.finally(() => root.classList.remove("theme-switch"));
  }
  return (
    <Button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark"
      variant="ghost" size="icon-tap" className="shrink-0 text-muted-foreground hover:text-foreground"
    >
      <Moon className="size-5 only-light" strokeWidth={1.75} />
      <Sun className="size-5 only-dark" strokeWidth={1.75} />
    </Button>
  );
}
