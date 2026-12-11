import { describe, expect, it } from "vitest";
import { assessRisk, classify, DEFAULT_THRESHOLDS } from "@/lib/risk";

describe("heat-risk screening", () => {
  it("uses the feels-like temperature when available", () => {
    expect(assessRisk({ temperature: 30, apparent: 36, humidity: 80 })?.level).toBe("elevated");
  });
  it("falls back to air temperature when feels-like is missing", () => {
    const r = assessRisk({ temperature: 26, apparent: null, humidity: null });
    expect(r?.basis).toBe("temperature");
    expect(r?.level).toBe("lower");
  });
  it("returns no category when no data is available", () => {
    expect(assessRisk({ temperature: null, apparent: null, humidity: null })).toBeNull();
  });
  it("respects user-edited thresholds", () => {
    expect(classify(30, DEFAULT_THRESHOLDS)).toBe("caution");
    expect(classify(30, { caution: 20, elevated: 25, high: 28, veryHigh: 40 })).toBe("high");
  });
});
