import { createFileRoute } from "@tanstack/react-router";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useLocal } from "@/lib/storage";
import { PageHeader, Panel } from "@/components/heat/ui";

export const Route = createFileRoute("/_authenticated/checklist")({
  head: () => ({
    meta: [
      { title: "Preparation Checklist — HeatSense AI" },
      { name: "description", content: "A simple checklist to prepare for time outdoors in hot weather." },
      { property: "og:title", content: "Preparation Checklist — HeatSense AI" },
      { property: "og:description", content: "Prepare for hot weather before you head out." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checklist,
});

const ITEMS = [
  { id: "water", label: "Drinking water packed", hint: "A refillable bottle you can sip from through the day." },
  { id: "sun", label: "Umbrella, hat or sun protection", hint: "Shade you can carry with you, plus sunscreen if you burn easily." },
  { id: "clothes", label: "Light, breathable clothing", hint: "Loose, light-coloured fabrics help sweat evaporate." },
  { id: "shade", label: "Identified a shaded or cool place", hint: "Somewhere at your destination to rest if you feel too hot." },
  { id: "plan", label: "Planned activity around the hottest hours", hint: "Strenuous tasks earlier or later in the day where possible." },
  { id: "signs", label: "Know the warning signs", hint: "Dizziness, headache, nausea, heavy sweating, confusion." },
  { id: "contact", label: "Someone knows your plans", hint: "Useful if you're working or travelling alone." },
];

function Checklist() {
  const [done, setDone] = useLocal<Record<string, boolean>>("checklist", {});
  const count = ITEMS.filter((i) => done[i.id]).length;
  const pct = Math.round((count / ITEMS.length) * 100);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Preparation" title="Before you head out">Tick what you've done. Saved on this device.</PageHeader>
      <Panel>
        <div className="flex items-center justify-between text-sm"><span className="font-semibold">Preparation progress</span><span className="text-muted-foreground">{count} of {ITEMS.length}</span></div>
        <Progress value={pct} className="mt-3 h-2" aria-label="Preparation progress" />
        <p className="mt-3 text-xs text-muted-foreground">Progress shows the steps you've reported, not a guarantee of safety.</p>
      </Panel>
      <Panel className="p-0">
        <ul className="divide-y divide-border">
          {ITEMS.map((i) => (
            <li key={i.id}>
              <label className="flex cursor-pointer items-start gap-3 px-5 py-4 hover:bg-muted">
                <Checkbox checked={!!done[i.id]} onCheckedChange={(v) => setDone((d) => ({ ...d, [i.id]: v === true }))} className="mt-0.5" />
                <span className="min-w-0">
                  <span className={`block font-medium ${done[i.id] ? "text-muted-foreground line-through" : ""}`}>{i.label}</span>
                  <span className="block text-sm text-muted-foreground">{i.hint}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </Panel>
      <Button variant="outline" className="rounded-xl" onClick={() => setDone({})} disabled={count === 0}>Reset checklist</Button>
    </div>
  );
}
