export type RiskLevel = "lower" | "caution" | "elevated" | "high" | "very-high";

/** Upper bounds (°C, "feels like") for each band; the last band is open-ended.
 * Defaults are prototype screening bands (27/32/41/54 °C), inspired by heat-index ranges but applied to Open-Meteo apparent temperature, not a validated heat index
 * and are user-editable. They are a screening aid, not clinical thresholds. */
export type Thresholds = { caution: number; elevated: number; high: number; veryHigh: number };

export const DEFAULT_THRESHOLDS: Thresholds = { caution: 27, elevated: 32, high: 41, veryHigh: 54 };

export const RISK_META: Record<RiskLevel, { label: string; summary: string }> = {
  lower: {
    label: "Lower",
    summary: "Conditions are on the milder side. Normal precautions still apply in direct sun.",
  },
  caution: {
    label: "Caution",
    summary: "Warm conditions. Prolonged activity, especially in sun, can become tiring.",
  },
  elevated: {
    label: "Elevated",
    summary: "Hot conditions. Plan shade, water and rest breaks if you will be outdoors.",
  },
  high: {
    label: "High",
    summary: "Very hot conditions. Limit strenuous outdoor activity and take frequent breaks in a cool place.",
  },
  "very-high": {
    label: "Very high",
    summary: "Extreme conditions. Avoid strenuous outdoor activity where you can.",
  },
};

export type RiskResult = {
  level: RiskLevel;
  basis: "apparent" | "temperature";
  value: number;
  reasons: string[];
};

export function validThresholds(t: Thresholds): boolean {
  return [t.caution, t.elevated, t.high, t.veryHigh].every(Number.isFinite) && t.caution < t.elevated && t.elevated < t.high && t.high < t.veryHigh;
}

export function classify(value: number, t: Thresholds): RiskLevel {
  if (value < t.caution) return "lower";
  if (value < t.elevated) return "caution";
  if (value < t.high) return "elevated";
  if (value < t.veryHigh) return "high";
  return "very-high";
}

export function assessRisk(
  input: { temperature: number | null; apparent: number | null; humidity: number | null; uv?: number | null; isDay?: boolean },
  t: Thresholds = DEFAULT_THRESHOLDS,
): RiskResult | null {
  if (!validThresholds(t)) return null;
  const basis = input.apparent !== null && Number.isFinite(input.apparent) ? "apparent" : input.temperature !== null && Number.isFinite(input.temperature) ? "temperature" : null;
  if (!basis) return null;
  const value = (basis === "apparent" ? input.apparent : input.temperature) as number;
  const level = classify(value, t);
  const reasons: string[] = [
    basis === "apparent"
      ? `"Feels like" temperature is ${value.toFixed(0)}°C, which falls in the ${RISK_META[level].label} band of your current thresholds.`
      : `Only air temperature (${value.toFixed(0)}°C) was available, so the category may understate how hot it feels.`,
  ];
  if (input.humidity !== null && input.humidity >= 70)
    reasons.push(`Humidity is high (${input.humidity.toFixed(0)}%), which slows sweat evaporation and makes cooling harder.`);
  if (input.temperature !== null && input.apparent !== null && input.apparent - input.temperature >= 3)
    reasons.push(`It feels about ${(input.apparent - input.temperature).toFixed(0)}°C hotter than the air temperature.`);
  if (input.uv != null && input.uv >= 6) reasons.push(`UV index is ${input.uv.toFixed(0)} (high), so direct sun adds heat load and sunburn risk.`);
  if (input.isDay === false) reasons.push("It is currently night-time; there is no direct sun, but heat can persist.");
  return { level, basis, value, reasons };
}
