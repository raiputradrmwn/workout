"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { upsertSet } from "@/lib/actions";

type SetInput = Parameters<typeof upsertSet>[0];

/**
 * Saves sets one at a time and keeps them on the phone until the server has them,
 * so a dead spot in the gym or a reload never loses a set.
 */
export function useSetQueue(sessionId: string) {
  const storageKey = `sets:${sessionId}`;
  const queue = useRef(new Map<string, SetInput>());
  const running = useRef<Promise<boolean> | null>(null);
  const [unsaved, setUnsaved] = useState(0);
  const [failing, setFailing] = useState(false);

  const persist = useCallback(() => {
    setUnsaved(queue.current.size);
    try {
      if (queue.current.size) localStorage.setItem(storageKey, JSON.stringify([...queue.current.values()]));
      else localStorage.removeItem(storageKey);
    } catch {
      /* private mode: the in-memory queue still works */
    }
  }, [storageKey]);

  /** Resolves true once everything is on the server. */
  const flush = useCallback((): Promise<boolean> => {
    running.current ??= (async () => {
      try {
        while (queue.current.size) {
          const [key, item] = queue.current.entries().next().value!;
          await upsertSet(item);
          if (queue.current.get(key) === item) queue.current.delete(key);
          persist();
        }
        setFailing(false);
        return true;
      } catch {
        setFailing(true);
        return false;
      } finally {
        running.current = null;
      }
    })();
    return running.current;
  }, [persist]);

  const save = useCallback(
    (item: SetInput) => {
      const key = `${item.exerciseId}:${item.setNumber}`;
      queue.current.delete(key);
      queue.current.set(key, item);
      persist();
      void flush();
    },
    [flush, persist],
  );

  /** Forget queued sets of an exercise that is being removed. */
  const drop = useCallback(
    (exerciseId: string, above = 0) => {
      for (const [k, v] of queue.current)
        if (v.exerciseId === exerciseId && v.setNumber > above) queue.current.delete(k);
      persist();
    },
    [persist],
  );

  /** Sets left over from an earlier visit that never reached the server. */
  const restore = useCallback((): SetInput[] => {
    try {
      const items = JSON.parse(localStorage.getItem(storageKey) ?? "[]") as SetInput[];
      for (const i of items) queue.current.set(`${i.exerciseId}:${i.setNumber}`, i);
      if (items.length) {
        persist();
        void flush();
      }
      return items;
    } catch {
      return [];
    }
  }, [flush, persist, storageKey]);

  useEffect(() => {
    if (!failing) return;
    const retry = () => void flush();
    const id = setInterval(retry, 5000);
    window.addEventListener("online", retry);
    return () => {
      clearInterval(id);
      window.removeEventListener("online", retry);
    };
  }, [failing, flush]);

  return { save, flush, drop, restore, unsaved, failing };
}
