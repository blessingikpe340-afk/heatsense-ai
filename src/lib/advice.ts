import type { RiskLevel } from "./risk";

export function prepAdvice(level: RiskLevel, opts: { uv?: number | null; rain?: number | null } = {}): string[] {
  const base = ["Carry drinking water and sip regularly, especially if you'll be walking or working.", "Know where you can find shade or a cool indoor space at your destination."];
  const extra: Record<RiskLevel, string[]> = {
    lower: ["Light, breathable clothing is usually enough."],
    caution: ["Wear light-coloured, breathable clothing.", "Plan short rests if you'll be active outdoors."],
    elevated: ["Use an umbrella, hat or sunscreen for time in direct sun.", "Avoid strenuous activity around midday where you can.", "Take regular breaks in shade."],
    high: ["Limit strenuous outdoor activity and schedule it for cooler hours if possible.", "Take frequent breaks in a cool place and watch for dizziness, headache or heavy sweating.", "Check on others who may be more vulnerable (older people, young children, people with health conditions)."],
    "very-high": ["Avoid strenuous outdoor activity where you can.", "Stay in cool or shaded places and rest often.", "Know the signs of heatstroke and how to get emergency help."],
  };
  const out = [...base, ...extra[level]];
  if (opts.uv != null && opts.uv >= 6) out.push("UV is high around this time: cover up and use sun protection.");
  if (opts.rain != null && opts.rain >= 50) out.push("Rain is fairly likely: an umbrella helps with both sun and showers.");
  return out;
}
