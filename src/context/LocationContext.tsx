import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { Platform, AppState } from "react-native";
import * as Location from "expo-location";
import { type GeoLocation } from "@/interface/alert";
import { updateUserLocation, setUserOffline } from "@/api/users";

interface LocationContextType {
  location: GeoLocation | null;
  loading: boolean;
  error: string | null;
  requestPermission: () => Promise<boolean>;
  refreshLocation: () => Promise<void>;
}

const LocationContext = createContext<LocationContextType | undefined>(
  undefined
);

export const LocationProvider: React.FC<{ children: React.ReactNode; userId?: string }> = ({
  children,
  userId,
}) => {
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = async (): Promise<boolean> => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      setError("Location permission denied");
      return false;
    }
    setError(null);
    return true;
  };

  const refreshLocation = async () => {
    try {
      setLoading(true);
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };
      setLocation(coords);
      if (userId) {
        updateUserLocation(userId, coords).catch(() => {});
      }
      setError(null);
    } catch {
      setError("Could not get location");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // expo-location is not reliable on web; skip native location APIs
    if (Platform.OS === "web") {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setLocation({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            });
            setLoading(false);
          },
          () => {
            setError("Location permission denied");
            setLoading(false);
          }
        );
      } else {
        setError("Geolocation not supported");
        setLoading(false);
      }
      return;
    }

    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      const granted = await requestPermission();
      if (!granted) {
        setLoading(false);
        return;
      }

      await refreshLocation();

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 100,
          timeInterval: 30000,
        },
        (loc) => {
          const coords = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          };
          setLocation(coords);
          if (userId) {
            updateUserLocation(userId, coords).catch(() => {});
          }
        }
      );
    })();

    return () => {
      subscription?.remove();
      if (userId) {
        setUserOffline(userId).catch(() => {});
      }
    };
  }, [userId]);

  return (
    <LocationContext.Provider
      value={{ location, loading, error, requestPermission, refreshLocation }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
};