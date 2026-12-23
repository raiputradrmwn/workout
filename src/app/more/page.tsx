import Link from "next/link";
import { ChevronRight, Footprints, History, Palette, Salad, Scale } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "More" };

const LINKS = [
  { href: "/history", label: "History", desc: "Every workout, edit or delete", icon: History },
  { href: "/treadmill", label: "Treadmill", desc: "Incline walk timer and log", icon: Footprints },
  { href: "/nutrition", label: "Nutrition", desc: "Meal plan and food swaps", icon: Salad },
  { href: "/appearance", label: "Appearance", desc: "Colour, dark mode, font, text size", icon: Palette },
  { href: "/credits", label: "Credits", desc: "Photo and video sources", icon: Scale },
];

export default function MorePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="More" />
      <ul className="card divide-y overflow-hidden">
        {LINKS.map(({ href, label, desc, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted">
              <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{label}</span>
                <span className="block text-sm text-muted-foreground">{desc}</span>
              </span>
              <ChevronRight className="size-[18px] text-muted-foreground" strokeWidth={1.75} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
