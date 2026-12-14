import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ListChecks, Droplets, Timer, Map, Gauge, SlidersHorizontal, Info, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/heat/ui";

export const Route = createFileRoute("/more")({
  head: () => ({
    meta: [
      { title: "More Tools — HeatSense AI" },
      { name: "description", content: "Extra HeatSense tools for preparing, logging water and tracking time outdoors." },
      { property: "og:title", content: "More Tools — HeatSense AI" },
      { property: "og:description", content: "Extra tools for hot-weather preparation and tracking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MoreTools,
});

const TOOLS = [
  { to: "/checklist", label: "Getting ready checklist", description: "Tick off water, shade and sun protection.", icon: ListChecks },
  { to: "/hydration", label: "Water log", description: "Record drinks and set water reminders.", icon: Droplets },
  { to: "/exposure", label: "Outdoor timer", description: "Track time outside and remember breaks.", icon: Timer },
  { to: "/compare", label: "Compare places", description: "See heat readings for your saved places.", icon: Map },
  { to: "/insights", label: "How heat status works", description: "Read more about the weather and heat bands.", icon: Gauge },
  { to: "/settings", label: "Heat status settings", description: "Change the temperatures used for each band.", icon: SlidersHorizontal },
  { to: "/about", label: "About HeatSense", description: "What the app can and cannot do.", icon: Info },
] as const;

function MoreTools() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setEmail(data.user?.email ?? null); });
    return () => { active = false; };
  }, []);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/home", replace: true });
  }
  return (
    <div className="space-y-6">
      <PageHeader title="More tools">Extra ways to prepare and keep track. These are optional.</PageHeader>
      <nav className="overflow-hidden rounded-2xl border border-border bg-card" aria-label="More tools">
        <ul className="divide-y divide-border">
          {TOOLS.map(({ to, label, description, icon: Icon }) => (
            <li key={to}>
              <Link to={to} className="flex min-h-20 items-center gap-4 px-4 py-4 hover:bg-muted">
                <Icon className="h-6 w-6 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold">{label}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{description}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section className="rounded-2xl border border-border bg-card p-4">
        <p className="text-sm font-bold">{email ? "Optional account" : "Using HeatSense as a guest"}</p>
        <p className="mt-1 break-all text-sm text-muted-foreground">{email ?? "All core tools are available without signing in. Your logs stay on this device."}</p>
        {email ? <button onClick={signOut} className="mt-3 min-h-11 font-semibold text-primary">Log out</button> : <Link to="/auth" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary">Optional sign in</Link>}
      </section>
      <p className="text-sm leading-relaxed text-muted-foreground">HeatSense gives general safety information. It does not provide medical advice or official weather warnings.</p>
    </div>
  );
}
