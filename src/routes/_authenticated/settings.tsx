import { createFileRoute } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useThresholds } from "@/lib/app-state";
import { DEFAULT_THRESHOLDS, RISK_META, type Thresholds } from "@/lib/risk";
import { PageHeader, Panel } from "@/components/heat/ui";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Screening Thresholds — HeatSense AI" },
      { name: "description", content: "Adjust the feels-like temperature thresholds used for the heat-risk screening." },
      { property: "og:title", content: "Screening Thresholds — HeatSense AI" },
      { property: "og:description", content: "Configure heat-risk screening bands." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Settings,
});

const FIELDS: { key: keyof Thresholds; label: string }[] = [
  { key: "caution", label: RISK_META.caution.label },
  { key: "elevated", label: RISK_META.elevated.label },
  { key: "high", label: RISK_META.high.label },
  { key: "veryHigh", label: RISK_META["very-high"].label },
];

function Settings() {
  const [t, setT] = useThresholds();
  const valid = t.caution < t.elevated && t.elevated < t.high && t.high < t.veryHigh;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Screening thresholds">Each band starts at the “feels like” temperature you set. Defaults are adapted from commonly published heat-index bands; they are not clinical thresholds.</PageHeader>
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.key} className="text-sm font-medium">
              {f.label} starts at (°C)
              <Input type="number" step="0.5" value={t[f.key]} onChange={(e) => setT({ ...t, [f.key]: Number(e.target.value) })} className="mt-1 h-10 rounded-lg" />
            </label>
          ))}
        </div>
        {!valid && <p role="alert" className="mt-3 text-sm text-destructive">Each threshold must be higher than the one before it.</p>}
        <Button variant="outline" className="mt-4 rounded-xl" onClick={() => setT(DEFAULT_THRESHOLDS)}>Restore defaults</Button>
      </Panel>
    </div>
  );
}
