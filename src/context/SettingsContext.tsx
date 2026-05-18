import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemeMode = "system" | "light" | "dark";

interface Settings {
  themeMode: ThemeMode;
  notificationsEnabled: boolean;
  broadcastRadius: number;
}

interface SettingsContextType extends Settings {
  updateThemeMode: (mode: ThemeMode) => void;
  updateNotifications: (enabled: boolean) => void;
  updateBroadcastRadius: (radius: number) => void;
}

const STORAGE_KEY = "@drive_lens_settings";

const defaultSettings: Settings = {
  themeMode: "system",
  notificationsEnabled: true,
  broadcastRadius: 10,
};

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored) {
        try {
          setSettings({ ...defaultSettings, ...JSON.parse(stored) });
        } catch {
          // ignore corrupted data
        }
      }
    });
  }, []);

  const persist = useCallback((updated: Settings) => {
    setSettings(updated);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const updateThemeMode = useCallback(
    (mode: ThemeMode) => persist({ ...settings, themeMode: mode }),
    [settings, persist]
  );

  const updateNotifications = useCallback(
    (enabled: boolean) =>
      persist({ ...settings, notificationsEnabled: enabled }),
    [settings, persist]
  );

  const updateBroadcastRadius = useCallback(
    (radius: number) => persist({ ...settings, broadcastRadius: radius }),
    [settings, persist]
  );

  return (
    <SettingsContext.Provider
      value={{
        ...settings,
        updateThemeMode,
        updateNotifications,
        updateBroadcastRadius,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};