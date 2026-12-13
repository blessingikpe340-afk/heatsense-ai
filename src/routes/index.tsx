import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import welcomeImage from "@/assets/heatsense-welcome.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Welcome to HeatSense AI — Know the Heat. Stay Safe." },
    { name: "description", content: "Understand the heat around you, check a destination, and learn simple ways to stay safe outdoors." },
    { property: "og:title", content: "Welcome to HeatSense AI" },
    { property: "og:description", content: "Know the Heat. Understand the Risk. Protect Yourself." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Welcome,
});

function Welcome() {
  const [loginNote, setLoginNote] = useState(false);
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-xl flex-col px-6 pb-8 pt-6 sm:pt-10">
      <div className="flex items-center justify-center gap-2.5">
        <img src="/favicon.svg" alt="" width={32} height={32} />
        <span className="font-display text-2xl font-semibold tracking-tight">HeatSense AI</span>
      </div>
      <div className="my-6 overflow-hidden rounded-3xl bg-accent sm:my-8">
        <img src={welcomeImage.url} alt="Friends checking the weather, carrying water and resting in the shade on a sunny day." width={1472} height={1104} fetchPriority="high" className="aspect-[4/3] w-full object-cover" />
      </div>
      <section className="text-center">
        <p className="text-sm font-bold tracking-wide text-primary">YOUR EVERYDAY HEAT SAFETY COMPANION</p>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Enjoy your day.<br />Stay safe in the heat.</h1>
        <p className="mx-auto mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">Check the heat around you or where you’re going, and know what to do to protect yourself.</p>
      </section>
      <div className="mt-7 space-y-3">
        <Link to="/home" className="flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-primary px-5 py-4 text-lg font-bold text-primary-foreground hover:opacity-95">Get started <ArrowRight className="h-5 w-5" aria-hidden /></Link>
        <button onClick={() => setLoginNote(true)} className="min-h-14 w-full rounded-2xl border-2 border-border bg-card px-5 py-3 text-lg font-semibold hover:bg-muted">Log in</button>
        {loginNote && <div role="status" className="rounded-2xl bg-muted p-4 text-center text-sm leading-relaxed">Account login is not available yet. You can use all heat checks without an account — choose Get started.</div>}
        <p className="text-center text-sm text-muted-foreground">No account needed to get started.</p>
      </div>
      <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">Know the Heat. Understand the Risk. Protect Yourself.</p>
    </main>
  );
}
