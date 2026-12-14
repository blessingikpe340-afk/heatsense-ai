import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useHydrationPrefs, useWaterLogs, isToday } from "@/lib/trackers";
import { PageHeader, Panel } from "@/components/heat/ui";

export const Route = createFileRoute("/hydration")({
  head: () => ({
    meta: [
      { title: "Hydration Log — HeatSense AI" },
      { name: "description", content: "Log the water you drink and set your own reminders." },
      { property: "og:title", content: "Hydration Log — HeatSense AI" },
      { property: "og:description", content: "Log water intake and set reminders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Hydration,
});

const nowTime = () => new Date().toTimeString().slice(0, 5);

function Hydration() {
  const [logs, setLogs] = useWaterLogs();
  const [prefs, setPrefs] = useHydrationPrefs();
  const [ml, setMl] = useState("250");
  const [time, setTime] = useState("");
  const today = logs.filter((l) => isToday(l.at)).sort((a, b) => b.at - a.at);
  const total = today.reduce((s, l) => s + l.ml, 0);
  const older = logs.filter((l) => !isToday(l.at)).sort((a, b) => b.at - a.at).slice(0, 20);

  const add = (amount: number) => {
    if (!(Number.isFinite(amount) && amount > 0 && amount <= 5000)) return;
    const [h, m] = (time || nowTime()).split(":").map(Number);
    const d = new Date(); d.setHours(h ?? 0, m ?? 0, 0, 0);
    setLogs((l) => [...l, { id: `${Date.now()}`, ml: Math.round(amount), at: d.getTime() }]);
    setTime("");
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Hydration" title="Water log">Record what you drink. Your needs depend on heat, activity and health, so there's no fixed target here.</PageHeader>
      <Panel>
        <p className="text-sm text-muted-foreground">Logged today</p>
        <p className="font-display text-5xl font-semibold">{total.toLocaleString()} <span className="text-2xl text-muted-foreground">ml</span></p>
        <p className="mt-1 text-xs text-muted-foreground">{today.length} {today.length === 1 ? "entry" : "entries"} · user-reported</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {[150, 250, 500, 750].map((a) => <Button key={a} variant="secondary" className="rounded-xl" onClick={() => add(a)}>+{a} ml</Button>)}
        </div>
        <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); add(Number(ml)); }}>
          <label className="text-sm">Amount (ml)<Input type="number" min={1} max={5000} value={ml} onChange={(e) => setMl(e.target.value)} className="mt-1 h-10 w-28 rounded-lg" /></label>
          <label className="text-sm">Time<Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 h-10 w-32 rounded-lg" /></label>
          <Button type="submit" className="h-10 rounded-lg"><Plus className="h-4 w-4" />Log</Button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">Leave time empty to use the current time.</p>
      </Panel>
      <Panel>
        <h2 className="mb-3 font-semibold">Today</h2>
        {today.length === 0 ? <p className="text-sm text-muted-foreground">Nothing logged yet today.</p> : <LogList items={today} onDelete={(id) => setLogs((l) => l.filter((x) => x.id !== id))} />}
      </Panel>
      <Panel>
        <h2 className="font-semibold">Reminders</h2>
        <div className="mt-3 flex items-center justify-between gap-3">
          <label htmlFor="hyd-rem" className="text-sm">Remind me to drink</label>
          <Switch id="hyd-rem" checked={prefs.remindersOn} onCheckedChange={(v) => setPrefs({ ...prefs, remindersOn: v, lastReminderAt: Date.now() })} />
        </div>
        <div className="mt-3 flex items-center gap-2 text-sm">
          <label htmlFor="hyd-min">Every</label>
          <Input id="hyd-min" type="number" min={5} max={480} value={prefs.intervalMinutes} onChange={(e) => setPrefs({ ...prefs, intervalMinutes: Math.min(480, Math.max(5, Number(e.target.value) || 5)) })} className="h-9 w-20 rounded-lg" />
          <span>minutes since my last log</span>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Reminders only appear while HeatSense is open. The app can't detect drinking automatically.</p>
      </Panel>
      {older.length > 0 && <Panel><h2 className="mb-3 font-semibold">Earlier</h2><LogList items={older} withDate onDelete={(id) => setLogs((l) => l.filter((x) => x.id !== id))} /></Panel>}
    </div>
  );
}

function LogList({ items, onDelete, withDate }: { items: { id: string; ml: number; at: number }[]; onDelete: (id: string) => void; withDate?: boolean }) {
  return (
    <ul className="divide-y divide-border text-sm">
      {items.map((l) => (
        <li key={l.id} className="flex items-center justify-between py-2">
          <span><span className="font-medium">{l.ml} ml</span> <span className="text-muted-foreground">· {new Date(l.at).toLocaleString([], withDate ? { dateStyle: "medium", timeStyle: "short" } : { timeStyle: "short" })}</span></span>
          <button onClick={() => onDelete(l.id)} className="min-h-11 min-w-11 rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-destructive" aria-label={`Delete ${l.ml} ml entry`}><Trash2 className="h-4 w-4" /></button>
        </li>
      ))}
    </ul>
  );
}
