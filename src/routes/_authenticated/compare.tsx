import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueries } from "@tanstack/react-query";
import { Map as MapIcon, X } from "lucide-react";
import { useHomePlace, useRecentPlaces, useThresholds, addRecent } from "@/lib/app-state";
import { weatherQuery, fmt } from "@/lib/weather";
import { assessRisk } from "@/lib/risk";
import { PlaceSearch } from "@/components/heat/PlaceSearch";
import { PageHeader, Panel, RiskBadge } from "@/components/heat/ui";

export const Route = createFileRoute("/_authenticated/compare")({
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
  const [home] = useHomePlace();
  const [recent, setRecent] = useRecentPlaces();
  const [t] = useThresholds();
  const places = [home, ...recent.filter((p) => p.id !== home.id)];
  const results = useQueries({ queries: places.map((p) => weatherQuery(p.latitude, p.longitude)) });
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Heat map" title="Compare locations">Live readings for the places you've searched, side by side.</PageHeader>
      <Panel><PlaceSearch placeholder="Add a place to compare" onPick={(p) => setRecent((r) => addRecent(r, p))} /></Panel>
      <Panel className="p-0">
        <ul className="divide-y divide-border">
          {places.map((p, i) => {
            const q = results[i];
            const d = q?.data;
            const risk = d ? assessRisk(d.current, t) : null;
            return (
              <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.name}{p.id === home.id && <span className="ml-2 text-xs text-muted-foreground">(home)</span>}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {q?.isPending ? "Loading…" : q?.isError ? "Live data unavailable" : d ? `${fmt(d.current.temperature, "°C")} · feels ${fmt(d.current.apparent, "°C")} · ${fmt(d.current.humidity, "%")} RH` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {risk && <RiskBadge level={risk.level} />}
                  {p.id !== home.id && <button onClick={() => setRecent((r) => r.filter((x) => x.id !== p.id))} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label={`Remove ${p.name}`}><X className="h-4 w-4" /></button>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">All readings: live Open-Meteo model data for each location's grid area. No sensors, hotspots or routes are shown.</p>
      </Panel>
      <Panel className="border-dashed bg-muted">
        <p className="flex items-center gap-2 font-semibold"><MapIcon className="h-4 w-4 text-primary" /> Community heat map — coming later</p>
        <p className="mt-2 text-sm text-muted-foreground">A street-level map built from community sensors, with hotspots and cooler-route suggestions, is planned for a future version. It isn't available yet, and nothing here simulates it. <Link to="/about" className="font-semibold text-primary hover:underline">See what's live</Link></p>
      </Panel>
    </div>
  );
}
