import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel } from "@/components/heat/ui";

export const Route = createFileRoute("/_authenticated/about")({
  head: () => ({
    meta: [
      { title: "About & Limitations — HeatSense AI" },
      { name: "description", content: "What HeatSense AI shows live, what you enter yourself, and what's still a prototype." },
      { property: "og:title", content: "About HeatSense AI" },
      { property: "og:description", content: "What's live, what's user-entered, and what's coming later." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const SECTIONS = [
  { title: "Live data", items: ["Current temperature, feels-like temperature, humidity, wind and hourly forecast from Open-Meteo (model data, not on-site sensors).", "Place search via OpenStreetMap Nominatim and Open-Meteo Geocoding.", "Your GPS position, only if you choose “Use my location” and allow it."] },
  { title: "Entered by you", items: ["Checklist ticks, water logs, outdoor session times and reminder preferences.", "All of it is stored only in this browser on this device — no account, nothing sent to a server."] },
  { title: "Calculated", items: ["The heat-risk category: an indicative screening from the feels-like temperature and your editable thresholds. Not a diagnosis, clinical assessment or official warning."] },
  { title: "Prototype / coming later", items: ["The assistant currently uses curated educational answers, not a live AI model.", "Community sensor heat map, hotspots and cooler routes are not built yet.", "Reminders only work while the app is open."] },
  { title: "What HeatSense can't do", items: ["It can't measure your body temperature.", "It can't detect sun or shade, umbrella use, or whether you drank water.", "It can't account for your exertion, clothing or health — all of which affect heat risk."] },
];

function About() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="About" title="HeatSense AI">An environmental heat-risk awareness companion for Calabar and beyond. Know the Heat. Understand the Risk. Protect Yourself.</PageHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        {SECTIONS.map((s) => (
          <Panel key={s.title}>
            <h2 className="font-semibold">{s.title}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </Panel>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Weather data by Open-Meteo.com (CC BY 4.0). Geocoding © OpenStreetMap contributors.</p>
    </div>
  );
}
