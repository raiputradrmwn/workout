"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** shadcn select for a plain list of options, sized for thumbs. */
export function OptionSelect({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <Select items={options} value={value} onValueChange={(v) => v != null && onChange(v)}>
      <SelectTrigger aria-label={label} className={cn("h-11 min-w-0 px-3 data-[size=default]:h-11", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start" alignItemWithTrigger={false}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="min-h-10 pl-3">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
