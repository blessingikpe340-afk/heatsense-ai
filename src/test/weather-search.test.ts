import { afterEach, describe, expect, it, vi } from "vitest";
import { searchPlaces } from "@/lib/weather";
afterEach(() => vi.unstubAllGlobals());
describe("hospital location search", () => {
  it.each(["University of Calabar Teaching Hospital", "UCTH Calabar"])("resolves %s to the verified hospital, not the city centre", async (query) => {
    const results = await searchPlaces(query);
    expect(results).toEqual([{ id: "osm-way-669695779", name: "University of Calabar Teaching Hospital", detail: "Satellite Town, Calabar, Cross River, Nigeria", latitude: 4.9553076, longitude: 8.3509878 }]);
  });
  it("keeps a real place result when the secondary provider is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce({ ok: true, json: async () => [{ place_id: 1, display_name: "Test location, Calabar", lat: "4.9", lon: "8.3" }] }).mockResolvedValue({ ok: false }));
    expect(await searchPlaces("Test location")).toHaveLength(1);
  });
});
