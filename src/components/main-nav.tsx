"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, BookOpen, CalendarRange, Dumbbell, Footprints, History, LayoutGrid, Palette, Salad, TrendingUp } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

const TABS = [
  { href: "/", label: "Today", icon: Dumbbell },
  { href: "/plan", label: "Program", icon: CalendarRange },
  { href: "/progress", label: "Progress", icon: TrendingUp },
  { href: "/exercises", label: "Exercises", icon: BookOpen },
];
const REST = [
  { href: "/history", label: "History", icon: History },
  { href: "/treadmill", label: "Treadmill", icon: Footprints },
  { href: "/nutrition", label: "Nutrition", icon: Salad },
  { href: "/appearance", label: "Appearance", icon: Palette },
];
const UNDER_MORE = [...REST.map((r) => r.href), "/credits"];

const isActive = (href: string, path: string) =>
  href === "/" ? path === "/" : href === "/more" ? path === "/more" || UNDER_MORE.some((m) => path.startsWith(m)) : path.startsWith(href);

/** Desktop: every page in one column. */
export function SideNav() {
  const path = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r px-3 py-5 lg:flex">
      <Link href="/" aria-label="Logbook home" className="px-3">
        <Logo />
      </Link>
      <nav aria-label="Main" className="mt-8 flex-1">
        <ul className="space-y-1">
          {[...TABS, ...REST].map(({ href, label, icon: Icon }, i) => {
            const active = isActive(href, path);
            return (
              <li key={href} className={i === TABS.length ? "pt-6" : ""}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-10 items-center gap-3 rounded-lg px-3 font-medium transition-colors ${
                    active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="size-[18px]" strokeWidth={1.75} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="flex items-center justify-between pl-3">
        <Link href="/credits" className="text-sm text-muted-foreground hover:text-foreground">
          Credits
        </Link>
        <ThemeToggle />
      </div>
    </aside>
  );
}

export function TopBar() {
  const path = usePathname();
  const under = UNDER_MORE.some((m) => path.startsWith(m));
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-background px-4 sm:px-6 lg:hidden">
      {under ? (
        <Link href="/more" className="-ml-2 inline-flex h-11 items-center gap-2 rounded-lg px-2 font-medium">
          <ArrowLeft className="size-[18px]" strokeWidth={1.75} /> More
        </Link>
      ) : (
        <Link href="/" aria-label="Logbook home">
          <Logo />
        </Link>
      )}
      <div className="-mr-2">
        <ThemeToggle />
      </div>
    </header>
  );
}

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {[...TABS, { href: "/more", label: "More", icon: LayoutGrid }].map(({ href, label, icon: Icon }) => {
          const active = isActive(href, path);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${active ? "text-foreground" : "text-muted-foreground"}`}
              >
                <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
