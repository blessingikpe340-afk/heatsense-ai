import { createFileRoute, Link } from "@tanstack/react-router";
import welcome from "@/assets/heatsense-welcome.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "HeatSense AI — Know the Heat" },
    { name: "description", content: "Check local heat, prepare for your destination and get practical safety advice. No account needed." },
    { property: "og:title", content: "HeatSense AI — Know the Heat" },
    { property: "og:description", content: "Know the Heat. Understand the Risk. Protect Yourself." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Welcome,
});
function Welcome() {
  return <main className="mx-auto max-w-xl px-6 py-8">
    <div className="flex items-center gap-3"><img src="/favicon.svg" alt="" width={40} height={40} /><span className="text-xl font-bold">HeatSense AI</span></div>
    <img src={welcome.url} alt="People preparing for a warm day with drinking water and shade" width={1024} height={1024} fetchPriority="high" className="mt-6 aspect-square w-full rounded-2xl object-cover" />
    <h1 className="mt-6 font-display text-4xl font-semibold">Enjoy your day. Stay safe in the heat.</h1>
    <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Know the Heat. Understand the Risk. Protect Yourself.</p>
    <p className="mt-3 leading-relaxed">Check the heat near you or where you’re going, and find simple safety advice.</p>
    <Link to="/home" className="mt-6 flex min-h-14 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">Get Started</Link>
    <p className="mt-3 text-center text-sm text-muted-foreground">No account or email needed.</p>
    <Link to="/auth" className="mt-3 flex min-h-11 items-center justify-center font-semibold text-primary">Optional sign in</Link>
  </main>;
}
