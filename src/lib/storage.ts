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
        if (raw !== null) setValue(JSON.parse(raw) as T);
      } catch {
        /* ignore corrupt data */
      }
    };
    read();
    setReady(true);
    const on = (e: Event) => {
      if ((e as CustomEvent<string>).detail === key) read();
    };
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, [key]);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        localStorage.setItem(`hs:${key}`, JSON.stringify(v));
        queueMicrotask(() => window.dispatchEvent(new CustomEvent(EVT, { detail: key })));
        return v;
      });
    },
    [key],
  );
  return [value, set, ready] as const;
}
