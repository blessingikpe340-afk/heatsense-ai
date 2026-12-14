import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useHomePlace, useThresholds } from "@/lib/app-state";
import { weatherQuery, forecastHour } from "@/lib/weather";
import { assessRisk, RISK_META, type RiskLevel } from "@/lib/risk";
import { CurrentConditions, ErrorNote, LoadingBlock, PageHeader, Panel, RiskCard, SourceLine } from "@/components/heat/ui";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Heat Insights — HeatSense AI" },
      { name: "description", content: "Understand the environmental conditions behind your heat-risk screening category." },
      { property: "og:title", content: "Heat Insights — HeatSense AI" },
      { property: "og:description", content: "Why your heat-risk category was assigned." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Insights,
});

function Insights() {
  const [place] = useHomePlace();
  const [t] = useThresholds();
  const w = useQuery({ ...weatherQuery(place.latitude, place.longitude), enabled: place.source !== "default" });
  const uv = w.data ? forecastHour(w.data.hourly, w.data.current.time)?.uv ?? null : null;
  const risk = w.data ? assessRisk({ ...w.data.current, uv }, t) : null;
  const bands: [RiskLevel, string][] = [
    ["lower", `below ${t.caution}°C`], ["caution", `${t.caution}–${t.elevated}°C`], ["elevated", `${t.elevated}–${t.high}°C`], ["high", `${t.high}–${t.veryHigh}°C`], ["very-high", `${t.veryHigh}°C and above`],
  ];
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Heat Insights" title={place.source === "default" ? "How heat status works" : `Conditions in ${place.name}`}>How the screening category is worked out, step by step.</PageHeader>
      {place.source === "default" && <Panel><p>Check your location or select a place first. No assumed location is shown.</p><Link to="/home" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary">Check heat where I am</Link></Panel>}
      {place.source !== "default" && w.isPending && <Panel><LoadingBlock /></Panel>}
      {w.isError && <ErrorNote message="Couldn't load live weather." onRetry={() => w.refetch()} />}
      {w.data && (
        <>
          <Panel><CurrentConditions w={w.data} /><SourceLine w={w.data} /></Panel>
          <RiskCard risk={risk} />
          {risk && (
            <Panel>
              <h2 className="mb-3 font-semibold">Why this category</h2>
              <ul className="list-disc space-y-2 pl-5 text-sm">{risk.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            </Panel>
          )}
        </>
      )}
      <Panel>
        <h2 className="font-semibold">How the screening works</h2>
        <p className="mt-2 text-sm text-muted-foreground">HeatSense uses the forecast “feels like” (apparent) temperature from Open-Meteo, which combines air temperature, humidity, wind and sunshine into one number. It is placed into a band using the thresholds below. These prototype bands are inspired by heat-index ranges, but apparent temperature is not the same as heat index. They are not clinically validated. You can change them.</p>
        <div className="mt-4 divide-y divide-border rounded-xl border border-border">
          {bands.map(([l, range]) => (
            <div key={l} className={`flex items-center justify-between px-4 py-2.5 text-sm ${risk?.level === l ? "bg-accent font-semibold" : ""}`}><span>{RISK_META[l].label}</span><span className="text-muted-foreground">{range}</span></div>
          ))}
        </div>
        <Link to="/settings" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Adjust thresholds</Link>
      </Panel>
      <Panel className="bg-muted">
        <h2 className="font-semibold">What this can't tell you</h2>
        <p className="mt-2 text-sm text-muted-foreground">Weather data alone can't fully represent your personal heat exposure. Standing in direct sun, physical exertion, heavy clothing, little air movement, age, pregnancy, medications and health conditions can all raise risk well beyond what the category suggests. This is an indicative screening aid, not a clinical assessment or an official heat warning.</p>
      </Panel>
    </div>
  );
}
