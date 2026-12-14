import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => { throw redirect({ to: "/auth", replace: true }); },
  head: () => ({ meta: [
    { title: "Sign in — HeatSense AI" },
    { name: "description", content: "Sign in to HeatSense AI to check the heat around you and get simple safety advice." },
    { property: "og:title", content: "Sign in — HeatSense AI" },
    { property: "og:description", content: "Know the Heat. Understand the Risk. Protect Yourself." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});
