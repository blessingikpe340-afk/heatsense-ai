import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useRecentPlaces, useThresholds, addRecent } from "@/lib/app-state";
import { useLocal } from "@/lib/storage";
import { weatherQuery, forecastHour, type Place } from "@/lib/weather";
import { assessRisk } from "@/lib/risk";
import { Input } from "@/components/ui/input";
import { PlaceSearch } from "@/components/heat/PlaceSearch";
import { ErrorNote, LoadingBlock, PageHeader, Panel, SimpleHeatResult } from "@/components/heat/ui";

export const Route = createFileRoute("/destination")({
  head: () => ({
    meta: [
      { title: "Check Heat at a Destination — HeatSense AI" },
      { name: "description", content: "Search for a place and see a simple heat check before you travel." },
      { property: "og:title", content: "Check Heat at a Destination — HeatSense AI" },
      { property: "og:description", content: "Check the heat where you're going, before you travel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Destination,
});

function Destination() {
  const [dest, setDest] = useLocal<Place | null>("destination", null);
  const [recent, setRecent] = useRecentPlaces();
  const [arrival, setArrival] = useState("");
  const pick = (p: Place) => { setDest(p); setRecent((r) => addRecent(r, p)); setArrival(""); };

  return (
    <div className="space-y-6">
      <PageHeader title="Check another place">Type where you are going. You can also add an arrival time.</PageHeader>
      <Panel>
        <PlaceSearch onPick={pick} label="Where are you going?" placeholder="For example, UCTH Calabar" />
      </Panel>

      {!dest && recent.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border p-5 text-center text-base text-muted-foreground">Try a place such as “Marian Market, Calabar”.</p>
      )}
      {recent.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Recent places</h2>
          <div className="flex flex-wrap gap-2">
            {recent.map((p) => (
              <button key={p.id} onClick={() => { setDest(p); setArrival(""); }} className={`min-h-11 rounded-full border px-4 py-2 text-base ${dest?.id === p.id ? "border-primary bg-accent" : "border-border bg-card hover:bg-muted"}`}>{p.name}</button>
            ))}
          </div>
        </div>
      )}
      {dest && <DestinationResult place={dest} arrival={arrival} setArrival={setArrival} />}
    </div>
  );
}

function DestinationResult({ place, arrival, setArrival }: { place: Place; arrival: string; setArrival: (v: string) => void }) {
  const [t] = useThresholds();
  const w = useQuery(weatherQuery(place.latitude, place.longitude));
  if (w.isPending) return <Panel><LoadingBlock /></Panel>;
  if (w.isError) return <ErrorNote message={`We could not get the weather for ${place.name}.`} onRetry={() => w.refetch()} />;
  const data = w.data;
  const today = data.current.time.slice(0, 10);
  const target = arrival ? `${today}T${arrival}` : data.current.time;
  const at = arrival ? forecastHour(data.hourly, target) : undefined;
  const currentHour = forecastHour(data.hourly, data.current.time);
  const risk = at ? assessRisk({ temperature: at.temperature, apparent: at.apparent, humidity: at.humidity, uv: at.uv }, t) : assessRisk({ ...data.current, uv: currentHour?.uv ?? null }, t);

  return (
    <section className="space-y-4" aria-live="polite">
      <div>
        <p className="text-sm font-semibold text-primary">Destination weather (not your current location)</p>
        <h2 className="text-2xl font-bold">{place.name}</h2>
        {place.detail && <p className="mt-1 text-base text-muted-foreground">{place.detail}</p>}
      </div>
      <label className="block rounded-2xl bg-muted p-4 text-base font-semibold">
        When will you arrive? <span className="font-normal text-muted-foreground">(optional)</span>
        <p className="mt-1 text-sm font-normal text-muted-foreground">Today, {today}, in {data.timezone}. Hourly forecast uses the hour containing your arrival time.</p>
        <Input type="time" value={arrival} onChange={(e) => setArrival(e.target.value)} className="mt-2 h-12 w-full rounded-xl bg-background text-base" />
      </label>
      {arrival && !at && <p className="text-sm text-muted-foreground">No forecast is available for that arrival time. Choose another time or clear it to see current conditions.</p>}
      {(!arrival || at) && <SimpleHeatResult weather={data} risk={risk} {...(at ? { hour: at } : {})} label={at ? `Expected around ${at.time.slice(11, 16)}` : "Heat there right now"} />}
      <p className="text-sm leading-relaxed text-muted-foreground">This is a forecast for the general area, not the exact building.</p>
    </section>
  );
}
