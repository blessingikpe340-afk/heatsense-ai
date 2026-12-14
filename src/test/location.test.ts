import { afterEach, describe, expect, it, vi } from "vitest";
import { getDeviceLocation, locationErrorMessage } from "@/lib/location";

afterEach(() => vi.unstubAllGlobals());

describe("device location checks", () => {
  it("returns only coordinates confirmed by the device and requests a fresh position", async () => {
    vi.stubGlobal("isSecureContext", true);
    const getCurrentPosition = vi.fn((success: (position: { coords: { latitude: number; longitude: number } }) => void) => success({ coords: { latitude: 4.9757, longitude: 8.3417 } }));
    vi.stubGlobal("navigator", { geolocation: { getCurrentPosition } });
    await expect(getDeviceLocation()).resolves.toEqual({ latitude: 4.9757, longitude: 8.3417 });
    expect(getCurrentPosition).toHaveBeenCalledWith(expect.any(Function), expect.any(Function), { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
  it("rejects denied permission instead of substituting Calabar", async () => {
    vi.stubGlobal("isSecureContext", true);
    vi.stubGlobal("navigator", { geolocation: { getCurrentPosition: (_success: unknown, failure: (error: unknown) => void) => failure({ code: 1 }) } });
    await expect(getDeviceLocation()).rejects.toEqual({ code: 1 });
    expect(locationErrorMessage({ code: 1 })).toContain("Location access is blocked");
  });
  it("explains a timeout with a manual search alternative", () => {
    expect(locationErrorMessage({ code: 3 })).toContain("search for your town");
  });
});
