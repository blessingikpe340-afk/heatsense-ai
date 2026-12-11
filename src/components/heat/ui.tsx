import type { ReactNode } from "react";
import { AlertTriangle, Thermometer, Droplets, Wind, Cloud, Radio } from "lucide-react";
import { RISK_META, type RiskLevel, type RiskResult } from "@/lib/risk";
import { fmt, type HourPoint, type Weather } from "@/lib/weather";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6">
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>}
      <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {children && <div className="mt-2 max-w-2xl text-muted-foreground">{children}</div>}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-2xl border border-border bg-card p-5 shadow-card", className)}>{children}</section>;
}

const RISK_BG: Record<RiskLevel, string> = {
  lower: "bg-risk-lower", caution: "bg-risk-caution", elevated: "bg-risk-elevated", high: "bg-risk-high", "very-high": "bg-risk-very-high",
};

export function RiskScale({ level }: { level: RiskLevel }) {
  const levels = Object.keys(RISK_META) as RiskLevel[];
  return (
    <div className="flex gap-1" aria-hidden>
      {levels.map((l) => (
        <div key={l} className={cn("h-1.5 flex-1 rounded-full", RISK_BG[l], l === level ? "opacity-100" : "opacity-20")} />
      ))}
    </div>
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-sm font-semibold">
      <span className={cn("h-2.5 w-2.5 rounded-full", RISK_BG[level])} />
      {RISK_META[level].label}
    </span>
  );
}

export function RiskCard({ risk }: { risk: RiskResult | null }) {
  if (!risk) return <Panel><p className="text-sm text-muted-foreground">Not enough data to assign a screening category.</p></Panel>;
  return (
    <Panel>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">Indicative heat-risk screening</p>
        <RiskBadge level={risk.level} />
      </div>
      <div className="mt-4"><RiskScale level={risk.level} /></div>
      <p className="mt-4 text-base">{RISK_META[risk.level].summary}</p>
      <p className="mt-3 text-xs text-muted-foreground">
        Based on {risk.basis === "apparent" ? "the forecast “feels like” temperature" : "air temperature"} only. Sun, wind, exertion, clothing and personal health also matter. Not a medical assessment or official warning.
      </p>
    </Panel>
  );
}

export function Stat({ icon: Icon, label, value }: { icon: typeof Thermometer; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted px-3 py-3">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Icon className="h-3.5 w-3.5" aria-hidden />{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

export function CurrentConditions({ w }: { w: Weather }) {
  const c = w.current;
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Stat icon={Thermometer} label="Air temp" value={fmt(c.temperature, "°C")} />
      <Stat icon={Thermometer} label="Feels like" value={fmt(c.apparent, "°C")} />
      <Stat icon={Droplets} label="Humidity" value={fmt(c.humidity, "%")} />
      <Stat icon={Wind} label="Wind" value={fmt(c.wind, " km/h")} />
    </div>
  );
}

export function SourceLine({ w }: { w: Weather }) {
  return (
    <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
      <Radio className="h-3.5 w-3.5 text-risk-lower" aria-hidden />
      Live forecast data from {w.source} · model reading for {w.current.time.replace("T", " ")} ({w.timezone}) · fetched {new Date(w.fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
    </p>
  );
}

export function HourlyStrip({ hours, highlight }: { hours: HourPoint[]; highlight?: string }) {
  if (hours.length === 0) return <p className="text-sm text-muted-foreground">No hourly forecast available.</p>;
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {hours.map((h) => {
        const active = highlight && h.time.slice(0, 13) === highlight.slice(0, 13);
        return (
          <div key={h.time} className={cn("min-w-[5.5rem] rounded-xl border px-3 py-2.5 text-center", active ? "border-primary bg-accent" : "border-border bg-background")}>
            <p className="text-xs font-medium text-muted-foreground">{h.time.slice(11, 16)}</p>
            <p className="mt-1 text-lg font-semibold">{fmt(h.apparent, "°")}</p>
            <p className="text-[11px] text-muted-foreground">feels like</p>
            <p className="mt-1 flex items-center justify-center gap-1 text-xs text-muted-foreground"><Droplets className="h-3 w-3" aria-hidden />{fmt(h.humidity, "%")}</p>
            {h.uv !== null && <p className="text-[11px] text-muted-foreground">UV {h.uv.toFixed(0)}</p>}
            {h.precipProb !== null && h.precipProb > 0 && <p className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground"><Cloud className="h-3 w-3" aria-hidden />{h.precipProb}%</p>}
          </div>
        );
      })}
    </div>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />
      <div className="min-w-0">
        <p className="font-medium">{message}</p>
        <p className="mt-1 text-muted-foreground">No live reading is shown rather than guessing. Check your connection and try again.</p>
        {onRetry && <button onClick={onRetry} className="mt-2 font-semibold text-primary underline-offset-4 hover:underline">Try again</button>}
      </div>
    </div>
  );
}

export function LoadingBlock({ label = "Fetching live weather…" }: { label?: string }) {
  return (
    <div className="space-y-3" aria-live="polite">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />)}
      </div>
    </div>
  );
}

export function EmergencyNote() {
  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold text-destructive"><AlertTriangle className="h-4 w-4" aria-hidden /> Suspected heatstroke is an emergency</p>
      <p className="mt-1 text-foreground/80">Confusion, collapse, seizures or a very high body temperature need urgent help. Call emergency services (in Nigeria, 112), move the person somewhere cool and start rapid cooling with water and fanning while help is arranged.</p>
    </div>
  );
}
