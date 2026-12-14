import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueries } from "@tanstack/react-query";
import { Map as MapIcon, X } from "lucide-react";
import { useThresholds, addRecent } from "@/lib/app-state";
import { useLocal } from "@/lib/storage";
import { weatherQuery, fmt, type Place } from "@/lib/weather";
import { assessRisk } from "@/lib/risk";
import { PlaceSearch } from "@/components/heat/PlaceSearch";
import { PageHeader, Panel, RiskBadge, SourceLine } from "@/components/heat/ui";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Heat Map & Location Comparison — HeatSense AI" },
      { name: "description", content: "Compare live heat conditions across places you've searched." },
      { property: "og:title", content: "Location Comparison — HeatSense AI" },
      { property: "og:description", content: "Compare live heat conditions across places." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Compare,
});

function Compare() {
  const [places, setPlaces] = useLocal<Place[]>("comparison-places", []);
  const [t] = useThresholds();
  const results = useQueries({ queries: places.map((p) => weatherQuery(p.latitude, p.longitude)) });
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Heat map" title="Compare locations">Add places to compare actual weather forecasts, side by side.</PageHeader>
      <Panel><PlaceSearch placeholder="Add a place to compare" onPick={(p) => setPlaces((r) => addRecent(r, p))} /></Panel>
      {places.length === 0 && <p className="rounded-xl bg-muted p-4">No places added yet. Search above to choose your first location.</p>}
      {places.length > 0 && <Panel className="p-0">
        <ul className="divide-y divide-border">
          {places.map((p, i) => {
            const q = results[i];
            const d = q?.data;
            const risk = d ? assessRisk(d.current, t) : null;
            return (
              <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {q?.isPending ? "Loading…" : q?.isError ? "Live data unavailable" : d ? `${fmt(d.current.temperature, "°C")} · feels ${fmt(d.current.apparent, "°C")} · humidity ${fmt(d.current.humidity, "%")}` : ""}
                  </p>
                  {q?.isError && <button className="min-h-11 text-sm font-semibold text-primary" onClick={() => q.refetch()}>Retry weather for {p.name}</button>}
                  {!q?.isError && d && <SourceLine w={d} />}
                </div>
                <div className="flex items-center gap-2">
                  {risk && <RiskBadge level={risk.level} />}
                  {<button onClick={() => setPlaces((r) => r.filter((x) => x.id !== p.id))} className="min-h-11 min-w-11 rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label={`Remove ${p.name}`}><X className="h-4 w-4" /></button>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">All readings: live Open-Meteo model data for each location's grid area. No sensors, hotspots or routes are shown.</p>
      </Panel>}
      <Panel className="border-dashed bg-muted">
        <p className="flex items-center gap-2 font-semibold"><MapIcon className="h-4 w-4 text-primary" /> Community heat map — coming later</p>
        <p className="mt-2 text-sm text-muted-foreground">A street-level map built from community sensors, with hotspots and cooler-route suggestions, is planned for a future version. It isn't available yet, and nothing here simulates it. <Link to="/about" className="font-semibold text-primary hover:underline">See what's live</Link></p>
      </Panel>
    </div>
  );
}
