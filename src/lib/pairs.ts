export const PAIRS_COOKIE = "supersets";

/**
 * Supersets are a choice: without one, every exercise is finished before the next starts.
 * Only the hybrid program is built around them, so there they start switched on.
 */
export function readPairs(v: string | undefined, programId: string | undefined): boolean {
  return v === "on" || (v !== "off" && programId === "hybrid");
}
