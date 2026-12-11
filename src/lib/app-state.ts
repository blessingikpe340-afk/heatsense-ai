import { useLocal } from "./storage";
import { DEFAULT_THRESHOLDS, type Thresholds } from "./risk";
import type { Place } from "./weather";

export const CALABAR: Place = {
  id: "default-calabar",
  name: "Calabar",
  detail: "Cross River, Nigeria",
  latitude: 4.9757,
  longitude: 8.3417,
};

export type SavedPlace = Place & { source: "default" | "search" | "gps" };

export const useHomePlace = () =>
  useLocal<SavedPlace>("home-place", { ...CALABAR, source: "default" });
export const useRecentPlaces = () => useLocal<Place[]>("recent-places", []);
export const useThresholds = () => useLocal<Thresholds>("thresholds", DEFAULT_THRESHOLDS);

export function addRecent(list: Place[], p: Place): Place[] {
  return [p, ...list.filter((x) => x.id !== p.id)].slice(0, 8);
}
