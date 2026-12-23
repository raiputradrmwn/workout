"use client";

import { useSyncExternalStore } from "react";

const WIDE = "(min-width: 1024px)";
/** Desktop gets three columns, phones one. */
export function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(WIDE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(WIDE).matches,
    () => false,
  );
}
