import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LocateFixed, MapPin, HeartHandshake, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useHomePlace, useThresholds } from "@/lib/app-state";
import { weatherQuery, hoursAround } from "@/lib/weather";
import { assessRisk } from "@/lib/risk";
import { ErrorNote, LoadingBlock, SimpleHeatResult } from "@/components/heat/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HeatSense AI — Simple Heat Checks and Safety Advice" },
      { name: "description", content: "Check the heat where you are or where you are going, and get simple heat safety advice." },
      { property: "og:title", content: "HeatSense AI — Heat made simple" },
      { property: "og:description", content: "Check the heat and know what to do next." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const [place, setPlace] = useHomePlace();
  const [t] = useThresholds();
  const [showHeat, setShowHeat] = useState(false);
  const [locating, setLocating] = useState(false);
  const w = useQuery(weatherQuery(place.latitude, place.longitude));
  const risk = w.data ? assessRisk({ ...w.data.current, uv: hoursAround(w.data.hourly, w.data.current.time, 1)[0]?.uv ?? null }, t) : null;

  const checkMyHeat = () => {
    setShowHeat(true);
    if (!("geolocation" in navigator)) {
      toast.error("This browser cannot find your location. Showing your saved or default place instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setPlace({ id: "gps", name: "Your current location", detail: "Location shared by your device", latitude: pos.coords.latitude, longitude: pos.coords.longitude, source: "gps" });
      },
      () => {
        setLocating(false);
        toast.error("We could not use your location. Showing your saved or default place instead.");
      },
      { timeout: 10000 },
    );
  };

  return (
    <div className="space-y-8">
      <section>
        <p className="text-base font-medium text-primary">Know the heat. Stay safe.</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight tracking-tight">What would you like to do?</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">Choose one option to get started.</p>
      </section>

      <section className="space-y-3" aria-label="HeatSense actions">
        <button onClick={checkMyHeat} disabled={locating} className="flex min-h-20 w-full items-center gap-4 rounded-2xl bg-primary px-5 py-4 text-left text-primary-foreground shadow-card transition-opacity hover:opacity-95 disabled:opacity-70">
          <LocateFixed className="h-7 w-7 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">{locating ? "Finding your location…" : "Check heat where I am"}</span>
            <span className="mt-0.5 block text-sm text-primary-foreground/85">Uses your location if you allow it</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
        </button>

        <Link to="/destination" className="flex min-h-20 w-full items-center gap-4 rounded-2xl border-2 border-border bg-card px-5 py-4 text-left shadow-card hover:bg-muted">
          <MapPin className="h-7 w-7 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">Check heat at a destination</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">See conditions before you travel</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
        </Link>

        <Link to="/assistant" className="flex min-h-20 w-full items-center gap-4 rounded-2xl border-2 border-border bg-card px-5 py-4 text-left shadow-card hover:bg-muted">
          <HeartHandshake className="h-7 w-7 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">Get heat safety advice</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">Simple answers to common questions</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
        </Link>
      </section>

      {showHeat && (
        <section className="space-y-3 border-t border-border pt-7" aria-live="polite">
          <div>
            <h2 className="text-2xl font-bold">Heat near you</h2>
            <p className="mt-1 text-base text-muted-foreground">{place.name}{place.source === "default" ? " (default location)" : ""}</p>
          </div>
          {w.isPending && <LoadingBlock label="Getting the latest weather…" />}
          {w.isError && <ErrorNote message="We could not get the latest weather." onRetry={() => w.refetch()} />}
          {w.data && <SimpleHeatResult weather={w.data} risk={risk} />}
          <p className="text-sm leading-relaxed text-muted-foreground">This is a weather forecast for the general area, not a sensor at your exact spot.</p>
        </section>
      )}
    </div>
  );
}
