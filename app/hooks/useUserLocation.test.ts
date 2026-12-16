import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useUserLocation, type UserCoordinates } from "./useUserLocation";

type Pos = { coords: { latitude: number; longitude: number } };

function installGeolocation(impl: Geolocation["getCurrentPosition"]) {
  const getCurrentPosition = vi.fn(impl);
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: { getCurrentPosition },
  });
  return getCurrentPosition;
}

function uninstallGeolocation() {
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: undefined,
  });
}

function pos(lat: number, lon: number): Pos {
  return { coords: { latitude: lat, longitude: lon } };
}

function geoErr(code = 2, message = "unavailable"): GeolocationPositionError {
  return { code, message, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError;
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  uninstallGeolocation();
});

describe("useUserLocation", () => {
  it("starts idle with no error and not loading", () => {
    const { result } = renderHook(() => useUserLocation());
    expect(result.current.loading).toBe(false);
    expect(result.current.geoError).toBeNull();
  });

  it("reports an unsupported-browser error when navigator.geolocation is missing", () => {
    uninstallGeolocation();
    const { result } = renderHook(() => useUserLocation());
    const success = vi.fn();

    act(() => result.current.getLocation(success));

    expect(result.current.geoError).toMatch(/not supported/i);
    expect(result.current.loading).toBe(false);
    expect(success).not.toHaveBeenCalled();
  });

  it("passes the browser's coordinates to the success callback", () => {
    installGeolocation((success) => (success as PositionCallback)(pos(43.6532, -79.3832) as GeolocationPosition));
    const { result } = renderHook(() => useUserLocation());
    const success = vi.fn<[UserCoordinates], void>();

    act(() => result.current.getLocation(success));

    expect(success).toHaveBeenCalledWith({ lat: 43.6532, lon: -79.3832 });
  });

  it("clears loading and keeps geoError null on a successful fix", () => {
    installGeolocation((success) => (success as PositionCallback)(pos(1, 2) as GeolocationPosition));
    const { result } = renderHook(() => useUserLocation());

    act(() => result.current.getLocation(() => {}));

    expect(result.current.loading).toBe(false);
    expect(result.current.geoError).toBeNull();
  });

  it("stays loading while the browser hasn't resolved yet", () => {
    installGeolocation(() => {}); // never calls back
    const { result } = renderHook(() => useUserLocation());

    act(() => result.current.getLocation(() => {}));

    expect(result.current.loading).toBe(true);
    expect(result.current.geoError).toBeNull();
  });

  it("flips loading from true to false across a success", () => {
    let fulfill: PositionCallback | null = null;
    installGeolocation((success) => { fulfill = success as PositionCallback; });
    const { result } = renderHook(() => useUserLocation());

    act(() => result.current.getLocation(() => {}));
    expect(result.current.loading).toBe(true);

    act(() => fulfill?.(pos(0, 0) as GeolocationPosition));
    expect(result.current.loading).toBe(false);
  });

  it("sets a friendly geoError when the browser errors out", () => {
    installGeolocation((_, error) => (error as PositionErrorCallback)(geoErr()));
    const { result } = renderHook(() => useUserLocation());
    const success = vi.fn();

    act(() => result.current.getLocation(success));

    expect(result.current.geoError).toMatch(/unable to retrieve/i);
    expect(result.current.loading).toBe(false);
    expect(success).not.toHaveBeenCalled();
  });

  it("logs the underlying geolocation error to the console", () => {
    const err = geoErr(1, "User denied Geolocation");
    installGeolocation((_, error) => (error as PositionErrorCallback)(err));
    const { result } = renderHook(() => useUserLocation());

    act(() => result.current.getLocation(() => {}));

    expect(console.error).toHaveBeenCalledWith(expect.stringMatching(/geolocation/i), err);
  });

  it("clears a prior error when getLocation is called again", () => {
    const geolocation = installGeolocation((_, error) => (error as PositionErrorCallback)(geoErr()));
    const { result } = renderHook(() => useUserLocation());

    act(() => result.current.getLocation(() => {}));
    expect(result.current.geoError).not.toBeNull();

    // Next call: swap in a hanging impl so we can observe the cleared-error state
    geolocation.mockImplementationOnce(() => {});
    act(() => result.current.getLocation(() => {}));
    expect(result.current.geoError).toBeNull();
    expect(result.current.loading).toBe(true);
  });

  it("invokes the success callback exactly once per successful fix", () => {
    installGeolocation((success) => (success as PositionCallback)(pos(10, 20) as GeolocationPosition));
    const { result } = renderHook(() => useUserLocation());
    const success = vi.fn();

    act(() => result.current.getLocation(success));

    expect(success).toHaveBeenCalledTimes(1);
  });

  it("delegates to navigator.geolocation.getCurrentPosition on every call", () => {
    const getCurrentPosition = installGeolocation((success) => (success as PositionCallback)(pos(0, 0) as GeolocationPosition));
    const { result } = renderHook(() => useUserLocation());

    act(() => result.current.getLocation(() => {}));
    act(() => result.current.getLocation(() => {}));

    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
  });
});
