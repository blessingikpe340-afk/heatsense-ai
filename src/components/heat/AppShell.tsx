import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Home, MapPin, HeartHandshake, LayoutGrid } from "lucide-react";
import { toast } from "sonner";
import { useActiveSession, useExposurePrefs, useHydrationPrefs, useWaterLogs, elapsedMs, notify } from "@/lib/trackers";

const NAV = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/destination", label: "Destination", icon: MapPin },
  { to: "/assistant", label: "Advice", icon: HeartHandshake },
  { to: "/more", label: "More tools", icon: LayoutGrid },
] as const;

export function Logo() {
  return (
    <Link to="/home" className="flex items-center gap-2.5" aria-label="HeatSense AI home">
      <img src="/favicon.svg" alt="" className="h-8 w-8" />
      <span className="font-display text-xl font-semibold tracking-tight">HeatSense AI</span>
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
          toast("Time for a break?", { description: "Find some shade, drink water and rest for a while." });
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
          toast("Time for some water?", { description: "If you drink some water, you can add it to your water log." });
          notify("HeatSense hydration reminder", "Your reminder interval has passed.");
        }
      }
    }, 15000);
    return () => clearInterval(id);
  }, [session, exp, hyd, logs, setSession, setHyd]);
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (pathname === "/" || pathname === "/auth" || pathname === "/reset-password") return <div className="min-h-screen bg-background font-sans text-foreground">{children}</div>;
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Reminders />
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-xl items-center justify-between px-5 py-4">
          <Logo />
          <span className="text-xs font-medium text-muted-foreground">Heat made simple</span>
        </div>
      </header>

      <a href="#main-content" className="skip-link">Skip to main content</a>
      <main id="main-content" className="mx-auto w-full max-w-xl px-5 pb-32 pt-7 sm:px-6">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur" aria-label="Main navigation">
        <div className="mx-auto grid max-w-xl grid-cols-4">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex min-h-[4.5rem] flex-col items-center justify-center gap-1 px-1 text-xs font-semibold text-muted-foreground"
              activeProps={{ className: "text-primary" }}
              activeOptions={{ exact: to === "/home" }}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
