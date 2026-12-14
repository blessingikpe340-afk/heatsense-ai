import { validCoordinates } from "./weather";
/** Only resolve with coordinates confirmed by this device, never a default place. */
export function getDeviceLocation(): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    if (!window.isSecureContext) {
      reject(new Error("secure-context"));
      return;
    }
    if (!navigator.geolocation) {
      reject(new Error("unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!validCoordinates(coords.latitude, coords.longitude)) { reject(new Error("invalid-coordinates")); return; }
        resolve({ latitude: coords.latitude, longitude: coords.longitude });
      },
      reject,
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  });
}

export function locationErrorMessage(error: unknown): string {
  const code = typeof error === "object" && error !== null && "code" in error ? error.code : null;
  if (code === 1) return "Location access is blocked. Allow location for this site in your browser settings, then try again. If you are in an embedded preview, open the app in a separate browser tab. Or search for your town below.";
  if (code === 2) return "Your device could not find its location. Turn on your phone’s location services and try again, or search for your town below.";
  if (code === 3) return "Finding your location took too long. Try again outdoors or near a window, or search for your town below.";
  if (error instanceof Error && error.message === "secure-context") return "Location needs a secure connection. Open the app using its https link, or search for your town below.";
  return "This browser cannot share your location right now. Try your phone’s browser, or search for your town below.";
}
