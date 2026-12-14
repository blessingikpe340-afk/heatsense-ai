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
  try {
    const r = await fetch(`${NOMINATIM}?format=json&limit=6&q=${encodeURIComponent(q)}`, {
      headers: { "Accept-Language": "en" },
    });
    if (r.ok) {
      const data = (await r.json()) as NominatimResult[];
      for (const d of data) {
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
      const r = await fetch(`${GEO}?count=5&language=en&format=json&name=${encodeURIComponent(term)}`);
      if (!r.ok) { if (out.length) continue; throw new Error("Location search is unavailable right now."); }
      const data = (await r.json()) as { results?: GeoResult[] };
      for (const g of data.results ?? []) {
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
  return out;
}

export async function fetchWeather(lat: number, lon: number): Promise<Weather> {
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
  const r = await fetch(`${FORECAST}?${params}`);
  if (!r.ok) throw new Error("Weather data is unavailable right now.");
  const d = (await r.json()) as {
    timezone: string;
    current: Record<string, number | string>;
    hourly: Record<string, (number | null)[]> & { time: string[] };
  };
  const num = (v: unknown) => (typeof v === "number" ? v : null);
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
      temperature: h["temperature_2m"]?.[i] ?? null,
      apparent: h["apparent_temperature"]?.[i] ?? null,
      humidity: h["relative_humidity_2m"]?.[i] ?? null,
      uv: h["uv_index"]?.[i] ?? null,
      precipProb: h["precipitation_probability"]?.[i] ?? null,
    })),
  };
}

export const weatherQuery = (lat: number, lon: number) => ({
  queryKey: ["weather", lat.toFixed(3), lon.toFixed(3)],
  queryFn: () => fetchWeather(lat, lon),
  staleTime: 10 * 60 * 1000,
  retry: 1,
});

/** Hours (local to the place) from `fromIso` onward, `count` long. */
export function hoursAround(hourly: HourPoint[], fromIso: string, count = 8): HourPoint[] {
  const start = hourly.findIndex((p) => p.time >= fromIso.slice(0, 13));
  const i = start < 0 ? 0 : Math.max(0, start - 1);
  return hourly.slice(i, i + count);
}

export const fmt = (v: number | null, unit: string, digits = 0) =>
  v === null ? "—" : `${v.toFixed(digits)}${unit}`;
