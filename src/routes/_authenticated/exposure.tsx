import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Play, Pause, Square, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useActiveSession, useExposurePrefs, useSessionHistory, elapsedMs, formatDuration } from "@/lib/trackers";
import { PageHeader, Panel } from "@/components/heat/ui";

export const Route = createFileRoute("/_authenticated/exposure")({
  head: () => ({
    meta: [
      { title: "Outdoor Exposure Timer — HeatSense AI" },
      { name: "description", content: "Time your outdoor sessions and get break reminders." },
      { property: "og:title", content: "Outdoor Exposure Timer — HeatSense AI" },
      { property: "og:description", content: "Time outdoor sessions with configurable break reminders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Exposure,
});

function Exposure() {
  const [s, setS] = useActiveSession();
  const [history, setHistory] = useSessionHistory();
  const [prefs, setPrefs] = useExposurePrefs();
  const [now, setNow] = useState(() => Date.now());
  const [label, setLabel] = useState("");
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);

  const start = () => { const t = Date.now(); setS({ id: String(t), label: label.trim() || "Outdoor session", startedAt: t, accumulated: 0, runningSince: t, lastReminderAt: t }); setLabel(""); };
  const pause = () => s && s.runningSince && setS({ ...s, accumulated: elapsedMs(s, Date.now()), runningSince: null });
  const resume = () => s && setS({ ...s, runningSince: Date.now(), lastReminderAt: Date.now() });
  const end = () => { if (!s) return; const t = Date.now(); setHistory((h) => [{ ...s, accumulated: elapsedMs(s, t), runningSince: null, endedAt: t }, ...h].slice(0, 30)); setS(null); };
  const askNotify = () => { if (typeof Notification !== "undefined") void Notification.requestPermission(); };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Outdoor exposure" title="Session timer">Track how long you've been out and get reminders to take breaks.</PageHeader>
      <div className="flex items-start gap-2.5 rounded-xl bg-muted p-4 text-sm text-muted-foreground"><Info className="mt-0.5 h-4 w-4 shrink-0" />This timer tracks session duration only. It cannot detect whether you're in direct sun or shade, or measure body temperature.</div>
      <Panel className="text-center">
        {s ? (
          <>
            <p className="text-sm font-medium text-muted-foreground">{s.label} · {s.runningSince ? "running" : "paused"}</p>
            <p className="my-4 font-display text-6xl font-semibold tabular-nums sm:text-7xl" aria-live="off">{formatDuration(elapsedMs(s, now))}</p>
            <div className="flex justify-center gap-2">
              {s.runningSince ? <Button variant="secondary" className="rounded-xl" onClick={pause}><Pause className="h-4 w-4" />Pause</Button> : <Button className="rounded-xl" onClick={resume}><Play className="h-4 w-4" />Resume</Button>}
              <Button variant="outline" className="rounded-xl" onClick={end}><Square className="h-4 w-4" />End session</Button>
            </div>
          </>
        ) : (
          <div className="mx-auto max-w-sm space-y-3">
            <p className="my-2 font-display text-6xl font-semibold tabular-nums text-muted-foreground">00:00</p>
            <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="What are you doing? (optional)" aria-label="Session label" className="h-11 rounded-xl" />
            <Button className="h-11 w-full rounded-xl" onClick={start}><Play className="h-4 w-4" />Start outdoor session</Button>
          </div>
        )}
      </Panel>
      <Panel>
        <h3 className="font-semibold">Break reminders</h3>
        <div className="mt-3 flex items-center justify-between gap-3">
          <label htmlFor="exp-rem" className="text-sm">Remind me while a session is running</label>
          <Switch id="exp-rem" checked={prefs.remindersOn} onCheckedChange={(v) => setPrefs({ ...prefs, remindersOn: v })} />
        </div>
        <div className="mt-3 flex items-center gap-2 text-sm">
          <label htmlFor="exp-min">Every</label>
          <Input id="exp-min" type="number" min={1} max={240} value={prefs.reminderMinutes} onChange={(e) => setPrefs({ ...prefs, reminderMinutes: Math.min(240, Math.max(1, Number(e.target.value) || 1)) })} className="h-9 w-20 rounded-lg" />
          <span>minutes</span>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Reminders appear while HeatSense is open in your browser. <button onClick={askNotify} className="font-semibold text-primary hover:underline">Allow system notifications</button></p>
      </Panel>
      <Panel>
        <h3 className="mb-3 font-semibold">Past sessions</h3>
        {history.length === 0 ? <p className="text-sm text-muted-foreground">No sessions yet.</p> : (
          <ul className="divide-y divide-border text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex justify-between py-2.5"><span className="min-w-0 truncate">{h.label} <span className="text-muted-foreground">· {new Date(h.startedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span></span><span className="shrink-0 font-medium tabular-nums">{formatDuration(h.accumulated)}</span></li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
