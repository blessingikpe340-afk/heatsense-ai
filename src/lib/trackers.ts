import { useLocal } from "./storage";

export type ExposureSession = {
  id: string;
  label: string;
  startedAt: number;
  /** ms accumulated before the current running stretch */
  accumulated: number;
  /** timestamp when the current running stretch began, null when paused */
  runningSince: number | null;
  endedAt?: number;
  lastReminderAt: number;
};

export type ExposurePrefs = { reminderMinutes: number; remindersOn: boolean };
export type WaterLog = { id: string; ml: number; at: number; note?: string };
export type HydrationPrefs = { remindersOn: boolean; intervalMinutes: number; lastReminderAt: number };

export const useActiveSession = () => useLocal<ExposureSession | null>("exposure-active", null);
export const useSessionHistory = () => useLocal<ExposureSession[]>("exposure-history", []);
export const useExposurePrefs = () =>
  useLocal<ExposurePrefs>("exposure-prefs", { reminderMinutes: 20, remindersOn: true });
export const useWaterLogs = () => useLocal<WaterLog[]>("water-logs", []);
export const useHydrationPrefs = () =>
  useLocal<HydrationPrefs>("hydration-prefs", { remindersOn: false, intervalMinutes: 60, lastReminderAt: 0 });

export function elapsedMs(s: ExposureSession, now: number) {
  return Math.max(0, s.accumulated) + (s.runningSince !== null ? Math.max(0, now - s.runningSince) : 0);
}

export function formatDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

export const isToday = (ts: number) => new Date(ts).toDateString() === new Date().toDateString();

export function notify(title: string, body: string) {
  try {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") new Notification(title, { body });
  } catch {
    /* toast still shows */
  }
}
