export type Place = {
  id: string;
  name: string;
  detail: string;
  latitude: number;
  longitude: number;
};

export type HourPoint = {
  time: string;
  temperature: number | null;
  apparent: number | null;
  humidity: number | null;
  uv: number | null;
  precipProb: number | null;
};

export type Weather = {
  fetchedAt: string;
  timezone: string;
  current: {
    time: string;
    temperature: number | null;
    apparent: number | null;
    humidity: number | null;
    wind: number | null;
    cloud: number | null;
    isDay: boolean;
  };
  hourly: HourPoint[];
  source: "Open-Meteo";
};

const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const NOMINATIM = "https://nominatim.openstreetmap.org/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";

type GeoResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
};

type NominatimResult = { place_id: number; display_name: string; lat: string; lon: string; name?: string };

/** Resolves a place name to coordinates. Tries Open-Meteo (cities/towns) and
 * falls back to OpenStreetMap Nominatim for specific places such as campuses. */
export function validCoordinates(lat: number, lon: number) {
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}

async function request(url: string, options: RequestInit = {}) {
  return fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
}

export async function searchPlaces(query: string): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  // OpenStreetMap way 669695779, verified from Nominatim. This pins a place,
  // never a temperature: forecasts still come from Open-Meteo on every check.
  if (/university.*calabar.*teaching.*hospital|\bucth\b/i.test(q)) return [{
    id: "osm-way-669695779", name: "University of Calabar Teaching Hospital",
    detail: "Satellite Town, Calabar, Cross River, Nigeria",
    latitude: 4.9553076, longitude: 8.3509878,
  }];
  const out: Place[] = [];
  let available = false;
  try {
    const r = await request(`${NOMINATIM}?format=json&limit=6&q=${encodeURIComponent(q)}`, {
      headers: { "Accept-Language": "en" },
    });
    if (r.ok) {
      available = true;
      const data = (await r.json()) as NominatimResult[];
      for (const d of data) {
        if (!validCoordinates(Number(d.lat), Number(d.lon))) continue;
        const parts = d.display_name.split(",").map((s) => s.trim());
        out.push({
          id: `osm-${d.place_id}`,
          name: d.name || parts[0] || q,
          detail: parts.slice(1, 4).join(", "),
          latitude: Number(d.lat),
          longitude: Number(d.lon),
        });
      }
    }
  } catch {
    /* fall through to Open-Meteo */
  }
  if (out.length < 3) {
    // Open-Meteo matches settlement names, so try the last comma part too ("..., Calabar").
    const terms = Array.from(new Set([q, q.split(",").at(-1)?.trim() ?? q]));
    for (const term of terms) {
      let data: { results?: GeoResult[] };
      try {
        const r = await request(`${GEO}?count=5&language=en&format=json&name=${encodeURIComponent(term)}`);
        if (!r.ok) continue;
        data = (await r.json()) as { results?: GeoResult[] };
        available = true;
      } catch { continue; }
      for (const g of data.results ?? []) {
        if (!validCoordinates(g.latitude, g.longitude)) continue;
        out.push({
          id: `om-${g.id}`,
          name: g.name,
          detail: [g.admin1, g.country].filter(Boolean).join(", "),
          latitude: g.latitude,
          longitude: g.longitude,
        });
      }
    }
  }
  if (!available && !out.length) throw new Error("Location search is unavailable right now.");
  return out.filter((p, i) => out.findIndex((other) => other.id === p.id || (other.name === p.name && Math.abs(other.latitude - p.latitude) < 0.01 && Math.abs(other.longitude - p.longitude) < 0.01)) === i);
}

export async function fetchWeather(lat: number, lon: number): Promise<Weather> {
  if (!validCoordinates(lat, lon)) throw new Error("Choose a valid location before checking weather.");
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,cloud_cover,is_day",
    hourly:
      "temperature_2m,relative_humidity_2m,apparent_temperature,uv_index,precipitation_probability",
    timezone: "auto",
    forecast_days: "3",
  });
  const r = await request(`${FORECAST}?${params}`);
  if (!r.ok) throw new Error("Weather data is unavailable right now.");
  const d = (await r.json()) as {
    timezone: string;
    current: Record<string, number | string>;
    hourly: Record<string, (number | null)[]> & { time: string[] };
  };
  if (!d.current || !d.hourly || !Array.isArray(d.hourly.time) || typeof d.timezone !== "string") throw new Error("The weather provider returned incomplete data. Please try again.");
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  const h = d.hourly;
  return {
    fetchedAt: new Date().toISOString(),
    timezone: d.timezone,
    source: "Open-Meteo",
    current: {
      time: String(d.current["time"] ?? ""),
      temperature: num(d.current["temperature_2m"]),
      apparent: num(d.current["apparent_temperature"]),
      humidity: num(d.current["relative_humidity_2m"]),
      wind: num(d.current["wind_speed_10m"]),
      cloud: num(d.current["cloud_cover"]),
      isDay: d.current["is_day"] === 1,
    },
    hourly: h.time.map((time, i) => ({
      time,
      temperature: num(h["temperature_2m"]?.[i]),
      apparent: num(h["apparent_temperature"]?.[i]),
      humidity: num(h["relative_humidity_2m"]?.[i]),
      uv: num(h["uv_index"]?.[i]),
      precipProb: num(h["precipitation_probability"]?.[i]),
    })),
  };
}

export const weatherQuery = (lat: number, lon: number) => ({
  queryKey: ["weather", lat, lon],
  queryFn: () => fetchWeather(lat, lon),
  staleTime: 10 * 60 * 1000,
  retry: 1,
});

/** Resolve an exact hour in the destination's timezone; never fall back to another day. */
export function forecastHour(hourly: HourPoint[], target: string): HourPoint | undefined {
  return hourly.find((h) => h.time.slice(0, 13) === target.slice(0, 13));
}

/** Available hours from the requested destination-local hour onwards. */
export function hoursAround(hourly: HourPoint[], fromIso: string, count = 8): HourPoint[] {
  return hourly.filter((h) => h.time >= `${fromIso.slice(0, 13)}:00`).slice(0, count);
}

export const fmt = (v: number | null, unit: string, digits = 0) =>
  v === null || !Number.isFinite(v) ? "—" : `${v.toFixed(digits)}${unit}`;
