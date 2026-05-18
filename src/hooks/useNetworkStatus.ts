import { useEffect, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";

/**
 * Lightweight online/offline detector.
 * Uses a periodic HEAD request to a known reliable endpoint.
 * Falls back to assuming online if fetch throws (e.g. CORS on web).
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    const check = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        await fetch("https://clients3.google.com/generate_204", {
          method: "HEAD",
          signal: controller.signal,
        });
        clearTimeout(timeout);
        setIsOnline(true);
      } catch {
        setIsOnline(false);
      }
    };

    // Check on mount
    check();

    // Re-check when app comes to foreground
    const handleAppState = (state: AppStateStatus) => {
      if (state === "active") check();
    };
    const sub = AppState.addEventListener("change", handleAppState);

    // Poll every 15s
    interval = setInterval(check, 15000);

    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, []);

  return isOnline;
}