// Preferensi tampilan. Disimpan per perangkat di cookie supaya server bisa
// langsung merender dengan gaya yang benar (tanpa kedip).

export const PREF_OPTIONS = {
  style: [
    { id: "classic", label: "Classic", desc: "Rounded and clean" },
    { id: "arena", label: "Arena", desc: "Sharp corners, heavy lines" },
    { id: "soft", label: "Soft", desc: "Very rounded, no lines, tinted" },
    { id: "compact", label: "Compact", desc: "Denser, fits more" },
  ],
  accent: [
    { id: "plate", label: "By workout", color: "linear-gradient(90deg,#e27d70 33%,#83abdb 33% 66%,#dfba69 66%)" },
    { id: "volt", label: "Volt", color: "#d4f53c" },
    { id: "yellow", label: "Yellow", color: "#ffd84a" },
    { id: "orange", label: "Orange", color: "#ff8a3d" },
    { id: "red", label: "Red", color: "#ff6b5e" },
    { id: "pink", label: "Pink", color: "#ff8fcf" },
    { id: "purple", label: "Purple", color: "#c4a8ff" },
    { id: "blue", label: "Blue", color: "#7cb8ff" },
    { id: "cyan", label: "Cyan", color: "#5ae6e6" },
    { id: "mint", label: "Mint", color: "#5ee8a8" },
    { id: "silver", label: "Silver", color: "#d6d6cf" },
  ],
  mode: [
    { id: "light", label: "Light" },
    { id: "dark", label: "Dark" },
    { id: "system", label: "System" },
  ],
  font: [
    { id: "barlow", label: "Barlow", sample: "var(--font-barlow-condensed)" },
    { id: "anton", label: "Anton", sample: "var(--font-anton)" },
    { id: "oswald", label: "Oswald", sample: "var(--font-oswald)" },
    { id: "grotesk", label: "Grotesk", sample: "var(--font-grotesk)" },
  ],
  size: [
    { id: "small", label: "Small" },
    { id: "normal", label: "Normal" },
    { id: "large", label: "Large" },
    { id: "xl", label: "Extra large" },
  ],
  motion: [
    { id: "on", label: "On" },
    { id: "off", label: "Off" },
  ],
} as const;

export type PrefKey = keyof typeof PREF_OPTIONS;
export type Prefs = Record<PrefKey, string>;

export const DEFAULT_PREFS: Prefs = {
  style: "classic",
  accent: "plate",
  mode: "system",
  font: "barlow",
  size: "normal",
  motion: "on",
};

export const PREF_KEYS = Object.keys(DEFAULT_PREFS) as PrefKey[];

/** Nama cookie per preferensi; "style" dipertahankan agar pilihan lama tetap terbaca. */
export const cookieName = (k: PrefKey) => (k === "style" ? "style" : `pref-${k}`);

function valid(k: PrefKey, v: string | undefined) {
  return !!v && (PREF_OPTIONS[k] as readonly { id: string }[]).some((o) => o.id === v);
}

export function readPrefs(jar: { get(name: string): { value: string } | undefined }): Prefs {
  const out = { ...DEFAULT_PREFS };
  for (const k of PREF_KEYS) {
    const v = jar.get(cookieName(k))?.value;
    if (valid(k, v)) out[k] = v!;
  }
  return out;
}
