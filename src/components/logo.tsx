/** Logbook mark: a barbell on its way up. */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#141414" />
      <g transform="rotate(-32 32 32)" fill="var(--volt)">
        <rect x="8" y="30" width="48" height="4" rx="2" />
        <rect x="14" y="20" width="6" height="24" rx="2" />
        <rect x="21" y="24" width="4" height="16" rx="1.5" />
        <rect x="44" y="20" width="6" height="24" rx="2" />
        <rect x="39" y="24" width="4" height="16" rx="1.5" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="display text-2xl">Logbook</span>
    </span>
  );
}
