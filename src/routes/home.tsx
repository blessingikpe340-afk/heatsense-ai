import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LocateFixed, MapPin, HeartHandshake, ArrowRight } from "lucide-react";
import { getDeviceLocation, locationErrorMessage } from "@/lib/location";
import { PlaceSearch } from "@/components/heat/PlaceSearch";
import type { SavedPlace } from "@/lib/app-state";
import { useHomePlace, useThresholds } from "@/lib/app-state";
import { weatherQuery, forecastHour } from "@/lib/weather";
import { assessRisk } from "@/lib/risk";
import { ErrorNote, LoadingBlock, SimpleHeatResult } from "@/components/heat/ui";

export const Route = createFileRoute("/home")({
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
  const [checkedPlace, setCheckedPlace] = useState<SavedPlace | null>(null);
  const [locationError, setLocationError] = useState("");
  const w = useQuery({ ...weatherQuery(checkedPlace?.latitude ?? place.latitude, checkedPlace?.longitude ?? place.longitude), enabled: checkedPlace !== null });
  const risk = w.data ? assessRisk({ ...w.data.current, uv: forecastHour(w.data.hourly, w.data.current.time)?.uv ?? null }, t) : null;

  const openLocationCheck = () => { setShowHeat(true); setCheckedPlace(null); setLocationError(""); };
  const checkMyHeat = async () => {
    setCheckedPlace(null);
    setLocationError("");
    setLocating(true);
    try {
      const coordinates = await getDeviceLocation();
      const current: SavedPlace = { id: "gps", name: "Your current location", detail: "Location shared by your device", ...coordinates, source: "gps" };
      setPlace(current);
      setCheckedPlace(current);
    } catch (error) {
      setLocationError(locationErrorMessage(error));
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="space-y-8">
      <section>
        <p className="text-base font-medium text-primary">Know the heat. Stay safe.</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight tracking-tight">What would you like to do?</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">Choose one option to get started.</p>
      </section>

      <section className="space-y-3" aria-label="HeatSense actions">
        <button onClick={openLocationCheck} disabled={locating} className="flex min-h-20 w-full items-center gap-4 rounded-2xl bg-primary px-5 py-4 text-left text-primary-foreground shadow-card transition-opacity hover:opacity-95 disabled:opacity-70">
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
            <p className="mt-1 text-base text-muted-foreground">{checkedPlace?.name ?? "Share your location or search for a place"}</p>
          </div>
          {!locating && !checkedPlace && <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-base leading-relaxed">HeatSense AI uses your device location to check the heat conditions around you. Your permission is required to continue.</p>
            <button onClick={checkMyHeat} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground"><LocateFixed className="h-5 w-5" aria-hidden />Use my location</button>
          </div>}
          {locating && <LoadingBlock label="Finding your location… Please allow location access when asked." />}
          {locationError && <div role="alert" className="rounded-2xl border border-border bg-muted p-4 text-base leading-relaxed">{locationError}</div>}
          {!locating && !checkedPlace && <div className="space-y-3">
            <p className="text-base text-muted-foreground">Prefer not to share your location? Type your town or a nearby place instead.</p>
            <PlaceSearch label="Your town or nearby place" placeholder="For example, Calabar" onPick={(selected) => { const manual: SavedPlace = { ...selected, source: "search" }; setPlace(manual); setCheckedPlace(manual); setLocationError(""); }} />
          </div>}
          {checkedPlace && w.isPending && <LoadingBlock label="Getting the latest weather…" />}
          {checkedPlace && w.isError && <ErrorNote message="We could not get the latest weather." onRetry={() => w.refetch()} />}
          {checkedPlace && !w.isError && w.data && <SimpleHeatResult weather={w.data} risk={risk} />}
          {checkedPlace?.source === "gps" && <div className="rounded-2xl bg-muted p-4 text-sm leading-relaxed">
            <p className="font-semibold">Your GPS location is confirmed</p>
            <p>Latitude {checkedPlace.latitude.toFixed(5)} · Longitude {checkedPlace.longitude.toFixed(5)}</p>
            <a href={`https://www.google.com/maps?q=${checkedPlace.latitude},${checkedPlace.longitude}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center font-bold text-primary underline">See my location on a map</a>
          </div>}
          <p className="text-sm leading-relaxed text-muted-foreground">This is a weather forecast for the general area, not a sensor at your exact spot.</p>
        </section>
      )}
    </div>
  );
}
