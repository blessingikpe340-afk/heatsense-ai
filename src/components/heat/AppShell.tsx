import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  Home, MapPin, Gauge, ListChecks, Timer, Droplets, MessageCircle, Map, Info, Menu, X, SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { useActiveSession, useExposurePrefs, useHydrationPrefs, useWaterLogs, elapsedMs, notify } from "@/lib/trackers";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/destination", label: "Destination", icon: MapPin },
  { to: "/insights", label: "Insights", icon: Gauge },
  { to: "/checklist", label: "Checklist", icon: ListChecks },
  { to: "/exposure", label: "Exposure", icon: Timer },
  { to: "/hydration", label: "Hydration", icon: Droplets },
  { to: "/assistant", label: "Assistant", icon: MessageCircle },
  { to: "/compare", label: "Heat map", icon: Map },
  { to: "/settings", label: "Thresholds", icon: SlidersHorizontal },
  { to: "/about", label: "About", icon: Info },
] as const;

const MOBILE = ["/", "/destination", "/exposure", "/hydration", "/assistant"] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <img src="/favicon.svg" alt="" className="h-8 w-8" />
      <span className="font-display text-lg font-semibold tracking-tight">HeatSense AI</span>
    </Link>
  );
}

function Reminders() {
  const [session, setSession] = useActiveSession();
  const [exp] = useExposurePrefs();
  const [hyd, setHyd] = useHydrationPrefs();
  const [logs] = useWaterLogs();
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      if (session && session.runningSince && exp.remindersOn) {
        const since = now - session.lastReminderAt;
        if (since >= exp.reminderMinutes * 60000 && elapsedMs(session, now) > 0) {
          setSession({ ...session, lastReminderAt: now });
          toast("Break reminder", { description: `You've been in an outdoor session ${exp.reminderMinutes}+ min since the last reminder. Consider shade, water and a rest.` });
          notify("HeatSense break reminder", "Consider a break in shade with some water.");
        }
      }
      if (hyd.remindersOn) {
        const lastLog = logs.reduce((m, l) => Math.max(m, l.at), 0);
        const ref = Math.max(lastLog, hyd.lastReminderAt);
        if (ref === 0) {
          setHyd({ ...hyd, lastReminderAt: now });
        } else if (now - ref >= hyd.intervalMinutes * 60000) {
          setHyd({ ...hyd, lastReminderAt: now });
          toast("Hydration reminder", { description: "Your reminder interval has passed. Log water if you drink some." });
          notify("HeatSense hydration reminder", "Your reminder interval has passed.");
        }
      }
    }, 15000);
    return () => clearInterval(id);
  }, [session, exp, hyd, logs, setSession, setHyd]);
  return null;
}

const linkCls =
  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground";
const activeCls = "bg-sidebar-accent text-foreground";

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Reminders />
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex">
        <Logo />
        <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className={linkCls} activeProps={{ className: activeCls }} activeOptions={{ exact: to === "/" }}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <p className="mt-auto text-xs leading-relaxed text-muted-foreground">
          Educational screening tool. Not medical advice or an official warning.
        </p>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 hover:bg-muted" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        {open && (
          <nav className="absolute inset-x-0 top-full grid grid-cols-2 gap-1 border-b border-border bg-background p-3 shadow-card" aria-label="All sections">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setOpen(false)} className={linkCls} activeProps={{ className: activeCls }} activeOptions={{ exact: to === "/" }}>
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <div className="lg:pl-60">
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Primary">
        {MOBILE.map((to) => {
          const item = NAV.find((n) => n.to === to)!;
          const Icon = item.icon;
          return (
            <Link key={to} to={to} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground" activeProps={{ className: "text-primary" }} activeOptions={{ exact: to === "/" }}>
              <Icon className="h-5 w-5" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
