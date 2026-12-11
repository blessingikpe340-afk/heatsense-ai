import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin, Clock, CheckCircle2 } from "lucide-react";
import { useRecentPlaces, useThresholds, addRecent } from "@/lib/app-state";
import { useLocal } from "@/lib/storage";
import { weatherQuery, hoursAround, type Place } from "@/lib/weather";
import { assessRisk } from "@/lib/risk";
import { prepAdvice } from "@/lib/advice";
import { Input } from "@/components/ui/input";
import { PlaceSearch } from "@/components/heat/PlaceSearch";
import { CurrentConditions, ErrorNote, HourlyStrip, LoadingBlock, PageHeader, Panel, RiskCard, SourceLine } from "@/components/heat/ui";

export const Route = createFileRoute("/destination")({
  head: () => ({
    meta: [
      { title: "Destination Heat Check — HeatSense AI" },
      { name: "description", content: "Search any destination and see live heat conditions and an hourly forecast around your arrival time." },
      { property: "og:title", content: "Destination Heat Check — HeatSense AI" },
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
  const pick = (p: Place) => { setDest(p); setRecent((r) => addRecent(r, p)); };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Destination Heat Check" title="Where are you heading?">
        Search any place — independent of where you are now — to see live conditions there.
      </PageHeader>
      <Panel><PlaceSearch onPick={pick} label="Search a destination" /></Panel>

      {!dest && recent.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No destination yet. Try “UCTH Calabar” or “Marian Market, Calabar”.</p>
      )}
      {recent.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {recent.map((p) => (
            <button key={p.id} onClick={() => setDest(p)} className={`rounded-full border px-3 py-1.5 text-sm ${dest?.id === p.id ? "border-primary bg-accent" : "border-border bg-card hover:bg-muted"}`}>{p.name}</button>
          ))}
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
  if (w.isError) return <ErrorNote message={`Couldn't load live weather for ${place.name}.`} onRetry={() => w.refetch()} />;
  const data = w.data;
  // Arrival time is in the destination's local time (the forecast is returned in its timezone).
  const today = data.current.time.slice(0, 10);
  const target = arrival ? `${today}T${arrival}` : data.current.time;
  const hours = hoursAround(data.hourly, target, 8);
  const at = arrival ? hours.find((h) => h.time.slice(0, 13) === target.slice(0, 13)) : undefined;
  const risk = at ? assessRisk({ temperature: at.temperature, apparent: at.apparent, humidity: at.humidity, uv: at.uv }, t) : assessRisk({ ...data.current, uv: hours[0]?.uv ?? null }, t);
  const advice = risk ? prepAdvice(risk.level, { uv: at?.uv ?? hours[0]?.uv ?? null, rain: at?.precipProb ?? null }) : [];
  return (
    <div className="space-y-4">
      <Panel>
        <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground"><MapPin className="h-3.5 w-3.5" /> Destination</p>
        <h2 className="mt-1 text-xl font-semibold">{place.name}</h2>
        <p className="text-sm text-muted-foreground">{place.detail} · {place.latitude.toFixed(4)}, {place.longitude.toFixed(4)}</p>
        <p className="mt-1 text-xs text-muted-foreground">Forecast is for the surrounding grid area, not the exact building.</p>
        <div className="mt-4"><CurrentConditions w={data} /></div>
        <SourceLine w={data} />
      </Panel>
      <Panel>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-semibold"><Clock className="h-4 w-4 text-primary" /> Hourly forecast</h3>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Arrival time (today, local)
            <Input type="time" value={arrival} onChange={(e) => setArrival(e.target.value)} className="h-9 w-32 rounded-lg" />
          </label>
        </div>
        <HourlyStrip hours={hours} {...(at ? { highlight: at.time } : {})} />
        {arrival && !at && <p className="mt-2 text-xs text-muted-foreground">That time has passed or is outside the forecast window; showing upcoming hours.</p>}
      </Panel>
      <div>
        <p className="mb-2 text-sm font-medium text-muted-foreground">{at ? `Screening for arrival around ${at.time.slice(11, 16)}` : "Screening for now"}</p>
        <RiskCard risk={risk} />
      </div>
      {advice.length > 0 && (
        <Panel>
          <h3 className="mb-3 font-semibold">How to prepare</h3>
          <ul className="space-y-2.5">
            {advice.map((a) => <li key={a} className="flex gap-2.5 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{a}</li>)}
          </ul>
        </Panel>
      )}
    </div>
  );
}
