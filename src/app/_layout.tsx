import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React from 'react';
import { useColorScheme, ActivityIndicator, View, StyleSheet } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { Slot, router, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LocationProvider } from '@/context/LocationContext';
import { SettingsProvider, useSettings, type ThemeMode } from '@/context/SettingsContext';
import { lightTheme, darkTheme } from '@/lib/theme';
import {
  registerForPushNotifications,
  addNotificationListeners,
} from '@/lib/notifications';
import UpdateBlocker from '@/components/UpdateBlocker';

SplashScreen.preventAutoHideAsync();

function useResolvedColorScheme() {
  const systemScheme = useColorScheme();
  const { themeMode } = useSettings();

  if (themeMode === 'light') return 'light';
  if (themeMode === 'dark') return 'dark';
  return systemScheme ?? 'light';
}

function AuthGate() {
  const { user, loading } = useAuth();
  const { notificationsEnabled } = useSettings();
  const segments = useSegments();

  // Register push notifications when user logs in (no-op in Expo Go)
  React.useEffect(() => {
    if (!user || !notificationsEnabled) return;
    registerForPushNotifications(user.uid).catch(() => {});
    const cleanup = addNotificationListeners();
    return cleanup;
  }, [user, notificationsEnabled]);

  React.useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inMainGroup = segments[0] === '(main)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && !inMainGroup) {
      router.replace('/(main)');
    }

    SplashScreen.hideAsync();
  }, [user, loading, segments]);

  return (
    <View style={styles.container}>
      <Slot />
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" />
        </View>
      )}
    </View>
  );
}

function LocationProviderWithAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return (
    <LocationProvider userId={user?.uid}>
      {children}
    </LocationProvider>
  );
}

function AppShell() {
  const colorScheme = useResolvedColorScheme();
  const isDark = colorScheme === 'dark';
  const paperTheme = isDark ? darkTheme : lightTheme;

  return (
    <PaperProvider theme={paperTheme}>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <UpdateBlocker>
          <AuthProvider>
            <LocationProviderWithAuth>
              <AuthGate />
            </LocationProviderWithAuth>
          </AuthProvider>
        </UpdateBlocker>
      </ThemeProvider>
    </PaperProvider>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <AppShell />
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
});
