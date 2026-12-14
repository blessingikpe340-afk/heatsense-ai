import { useCallback, useEffect, useState } from "react";

const EVT = "heatsense-storage";

/** localStorage-backed state, hydration-safe (reads after mount) and synced across components. */
export function useLocal<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem(`hs:${key}`);
        if (raw !== null) {
          const parsed: unknown = JSON.parse(raw);
          if (compatible(parsed, initial)) setValue(parsed as T);
        }
      } catch {
        /* ignore corrupt data */
      }
    };
    read();
    setReady(true);
    const on = (e: Event) => {
      if ((e as CustomEvent<string>).detail === key) read();
    };
    const storage = (e: StorageEvent) => { if (e.key === `hs:${key}`) read(); };
    window.addEventListener("storage", storage);
    window.addEventListener(EVT, on);
    return () => { window.removeEventListener(EVT, on); window.removeEventListener("storage", storage); };
  }, [key]); // Initial defaults intentionally read only when the storage key changes.
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try { localStorage.setItem(`hs:${key}`, JSON.stringify(v)); } catch { /* Continue in memory when storage is blocked or full. */ }
        queueMicrotask(() => window.dispatchEvent(new CustomEvent(EVT, { detail: key })));
        return v;
      });
    },
    [key],
  );
  return [value, set, ready] as const;
}

/** Reject malformed shapes before browser data enters calculations or screens. */
export function compatible(value: unknown, initial: unknown): boolean {
  if (initial === null) return value === null || (typeof value === "object" && !Array.isArray(value));
  if (Array.isArray(initial)) return Array.isArray(value) && value.every((item) => item !== null && typeof item === "object");
  if (typeof initial === "object" && initial !== null) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
    return Object.entries(initial).every(([key, entry]) => compatible((value as Record<string, unknown>)[key], entry));
  }
  return typeof value === typeof initial && (typeof value !== "number" || Number.isFinite(value));
}
