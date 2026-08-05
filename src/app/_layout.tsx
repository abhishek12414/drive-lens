import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import React from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { Stack, SplashScreen } from 'expo-router';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LocationProvider } from '@/context/LocationContext';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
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

function SplashScreenController() {
  const { loading } = useAuth();

  React.useEffect(() => {
    if (!loading) {
      SplashScreen.hideAsync();
    }
  }, [loading]);

  return null;
}

function RootNavigator() {
  const { user, loading } = useAuth();
  const { notificationsEnabled } = useSettings();

  // Push notifications after login (no-op in Expo Go)
  React.useEffect(() => {
    if (!user || !notificationsEnabled) return;
    registerForPushNotifications(user.uid).catch(() => {});
    return addNotificationListeners();
  }, [user, notificationsEnabled]);

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Protected guard={!loading && !!user}>
        <Stack.Screen name="(main)" />
      </Stack.Protected>
      <Stack.Protected guard={!loading && !user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Screen name="index" options={{ animation: 'none' }} />
    </Stack>
  );
}

function LocationProviderWithAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return <LocationProvider userId={user?.uid}>{children}</LocationProvider>;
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
            <SplashScreenController />
            <LocationProviderWithAuth>
              <RootNavigator />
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
