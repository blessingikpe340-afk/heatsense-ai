import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LocateFixed, MapPin, ArrowRight, ListChecks, Timer, Droplets, MessageCircle, Search } from "lucide-react";
import { toast } from "sonner";
import { useHomePlace, useThresholds } from "@/lib/app-state";
import { weatherQuery, hoursAround } from "@/lib/weather";
import { assessRisk } from "@/lib/risk";
import { Button } from "@/components/ui/button";
import { PlaceSearch } from "@/components/heat/PlaceSearch";
import { CurrentConditions, ErrorNote, HourlyStrip, LoadingBlock, Panel, RiskCard, SourceLine } from "@/components/heat/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HeatSense AI — Know the Heat. Understand the Risk." },
      { name: "description", content: "Check current heat conditions, an indicative heat-risk screening and practical precautions for Calabar or anywhere." },
      { property: "og:title", content: "HeatSense AI" },
      { property: "og:description", content: "Know the Heat. Understand the Risk. Protect Yourself." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Home() {
  const [place, setPlace] = useHomePlace();
  const [t] = useThresholds();
  const [changing, setChanging] = useState(false);
  const [locating, setLocating] = useState(false);
  const w = useQuery(weatherQuery(place.latitude, place.longitude));
  const risk = w.data ? assessRisk({ ...w.data.current, uv: hoursAround(w.data.hourly, w.data.current.time, 1)[0]?.uv ?? null }, t) : null;

  const useGps = () => {
    if (!("geolocation" in navigator)) { toast.error("Location is not available in this browser. Search instead."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setPlace({ id: "gps", name: "Your location", detail: `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`, latitude: pos.coords.latitude, longitude: pos.coords.longitude, source: "gps" });
      },
      () => { setLocating(false); toast.error("Location permission was not granted. You can search for a place instead."); },
      { timeout: 10000 },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground" suppressHydrationWarning>{greeting()}</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Know the heat before you go.</h1>
        <p className="mt-2 text-muted-foreground">Know the Heat. Understand the Risk. Protect Yourself.</p>
      </div>

      <Panel>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground"><MapPin className="h-3.5 w-3.5" aria-hidden /> {place.source === "gps" ? "Your location (GPS)" : place.source === "default" ? "Default location" : "Chosen location"}</p>
            <h2 className="mt-1 truncate text-xl font-semibold">{place.name}</h2>
            <p className="truncate text-sm text-muted-foreground">{place.detail}</p>
          </div>
          <Button variant="outline" size="sm" className="rounded-lg" onClick={() => setChanging((c) => !c)}>{changing ? "Close" : "Change"}</Button>
        </div>
        {changing && (
          <div className="mt-4 space-y-3 rounded-xl bg-muted p-4">
            <Button variant="secondary" onClick={useGps} disabled={locating} className="w-full rounded-lg sm:w-auto"><LocateFixed className="h-4 w-4" /> {locating ? "Requesting location…" : "Use my location"}</Button>
            <p className="text-xs text-muted-foreground">Your browser will ask for permission. Coordinates stay on this device and are only sent to the weather provider.</p>
            <PlaceSearch placeholder="Search a city or area" onPick={(p) => { setPlace({ ...p, source: "search" }); setChanging(false); }} />
          </div>
        )}
        <div className="mt-5">
          {w.isPending && <LoadingBlock />}
          {w.isError && <ErrorNote message="Couldn't load live weather for this location." onRetry={() => w.refetch()} />}
          {w.data && (
            <>
              <div className="mb-4 flex items-end gap-3">
                <span className="font-display text-6xl font-semibold leading-none">{w.data.current.temperature?.toFixed(0) ?? "—"}°</span>
                <span className="pb-1 text-sm text-muted-foreground">feels like {w.data.current.apparent?.toFixed(0) ?? "—"}°C · humidity {w.data.current.humidity?.toFixed(0) ?? "—"}%</span>
              </div>
              <CurrentConditions w={w.data} />
              <SourceLine w={w.data} />
            </>
          )}
        </div>
      </Panel>

      {w.data && (
        <>
          <RiskCard risk={risk} />
          <Panel>
            <h3 className="mb-3 font-semibold">Next few hours</h3>
            <HourlyStrip hours={hoursAround(w.data.hourly, w.data.current.time, 8)} />
          </Panel>
          <Link to="/insights" className="flex items-center justify-between rounded-2xl border border-border bg-card px-5 py-4 text-sm font-semibold shadow-card hover:bg-muted">
            Why this category? See heat insights <ArrowRight className="h-4 w-4" />
          </Link>
        </>
      )}

      <div>
        <h3 className="mb-3 font-semibold">What would you like to do?</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { to: "/destination", label: "Check a destination", icon: Search, primary: true },
            { to: "/checklist", label: "Prepare checklist", icon: ListChecks },
            { to: "/exposure", label: "Start outdoor timer", icon: Timer },
            { to: "/hydration", label: "Log water", icon: Droplets },
            { to: "/assistant", label: "Ask about heat health", icon: MessageCircle },
          ].map(({ to, label, icon: Icon, primary }) => (
            <Link key={to} to={to} className={primary ? "flex flex-col gap-3 rounded-2xl bg-navy p-4 text-navy-foreground shadow-card" : "flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-card hover:bg-muted"}>
              <Icon className={primary ? "h-5 w-5 text-primary" : "h-5 w-5 text-primary"} aria-hidden />
              <span className="text-sm font-semibold">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
