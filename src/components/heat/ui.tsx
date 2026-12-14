import type { ReactNode } from "react";
import { AlertTriangle, Thermometer, Droplets, Wind, Cloud, Radio } from "lucide-react";
import { RISK_META, type RiskLevel, type RiskResult } from "@/lib/risk";
import { fmt, type HourPoint, type Weather } from "@/lib/weather";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6">
      {eyebrow && <p className="text-sm font-semibold text-primary">{eyebrow}</p>}
      <h1 className="mt-1 font-display text-4xl font-semibold leading-tight tracking-tight">{title}</h1>
      {children && <div className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{children}</div>}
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

const SIMPLE_RISK: Record<RiskLevel, { explanation: string; nextStep: string }> = {
  lower: {
    explanation: "It is relatively mild, but direct sun can still feel hot.",
    nextStep: "Carry water and take a break if you are outside for a long time.",
  },
  caution: {
    explanation: "It is warm enough for outdoor activity to become tiring.",
    nextStep: "Drink water regularly and plan short breaks in the shade.",
  },
  elevated: {
    explanation: "It is hot. Your body may find it harder to cool down.",
    nextStep: "Avoid heavy activity around midday and take regular shade breaks.",
  },
  high: {
    explanation: "It is very hot and could be unsafe for strenuous outdoor activity.",
    nextStep: "Move somewhere cool, drink water and avoid heavy activity if you can.",
  },
  "very-high": {
    explanation: "Conditions are extreme and could quickly become dangerous.",
    nextStep: "Stay somewhere cool and avoid outdoor activity where possible.",
  },
};

export function SimpleHeatResult({ weather, risk, hour, label = "Heat right now" }: { weather: Weather; risk: RiskResult | null; hour?: HourPoint; label?: string }) {
  const temperature = hour ? hour.temperature : weather.current.temperature;
  const apparent = hour ? hour.apparent : weather.current.apparent;
  const humidity = hour ? hour.humidity : weather.current.humidity;
  return (
    <Panel className="p-5">
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <div className="mt-2 flex items-end gap-3">
        <span className="font-display text-6xl font-semibold leading-none">{fmt(temperature, "°C")}</span>
        <span className="pb-1 text-base text-muted-foreground">Air temperature · Feels like {fmt(apparent, "°C")}</span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Humidity {fmt(humidity, "%")}{hour?.uv != null ? ` · UV index ${fmt(hour.uv, "")}` : ""}</p>
      {risk ? (
        <div className="mt-6 border-t border-border pt-5">
          <div className="flex items-center gap-3">
            <RiskBadge level={risk.level} />
            <span className="text-sm text-muted-foreground">heat status</span>
          </div>
          <p className="mt-4 text-lg leading-relaxed">{SIMPLE_RISK[risk.level].explanation}</p>
          <div className="mt-4 rounded-xl bg-accent p-4">
            <p className="text-sm font-bold uppercase tracking-wide text-accent-foreground">What to do</p>
            <p className="mt-1 text-base font-semibold leading-relaxed text-accent-foreground">{SIMPLE_RISK[risk.level].nextStep}</p>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-base text-muted-foreground">There is not enough weather information to give a heat status.</p>
      )}
      {risk && <details className="mt-4 text-sm leading-relaxed">
        <summary className="cursor-pointer py-3 font-semibold">Why this heat status?</summary>
        <ul className="list-disc space-y-2 pl-5">{risk.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
      </details>}
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Screening guidance only, not a diagnosis or official warning. Sun, wind, activity, clothing and personal health also affect your risk.</p>
      <SourceLine w={weather} />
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
    <p className="mt-4 text-xs text-muted-foreground">
      <Radio className="h-3.5 w-3.5 text-risk-lower" aria-hidden />
      Weather model: {w.source} · retrieved {new Date(w.fetchedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })} · conditions at {w.current.time.replace("T", " ")} ({w.timezone})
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
        {onRetry && <button onClick={onRetry} className="mt-2 min-h-11 font-semibold text-primary underline-offset-4 hover:underline">Try again</button>}
      </div>
    </div>
  );
}

export function LoadingBlock({ label = "Getting the latest weather…" }: { label?: string }) {
  return (
    <div className="space-y-3" aria-live="polite">
      <p className="text-base text-muted-foreground">{label}</p>
      <div className="h-40 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

export function EmergencyNote() {
  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold text-destructive"><AlertTriangle className="h-4 w-4" aria-hidden /> Suspected heatstroke is an emergency</p>
      <p className="mt-1 text-foreground/80">Confusion, collapse, seizures or a very high body temperature need urgent help. Call emergency services (in Nigeria, 112), move the person somewhere cool and start rapid cooling with water and fanning while help is arranged. Do not give drinks to someone who is confused or unconscious.</p>
    </div>
  );
}
