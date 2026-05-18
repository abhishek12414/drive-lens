import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React from 'react';
import { useColorScheme, ActivityIndicator, View, StyleSheet } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { Slot, router, useSegments } from 'expo-router';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LocationProvider } from '@/context/LocationContext';
import { SettingsProvider, useSettings, type ThemeMode } from '@/context/SettingsContext';
import { lightTheme, darkTheme } from '@/lib/theme';
import {
  registerForPushNotifications,
  addNotificationListeners,
} from '@/lib/notifications';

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

  // Register push notifications when user logs in
  React.useEffect(() => {
    if (!user || !notificationsEnabled) return;
    registerForPushNotifications(user.uid);
    const cleanup = addNotificationListeners();
    return cleanup;
  }, [user, notificationsEnabled]);

  React.useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(main)');
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Slot />;
}

function AppShell() {
  const colorScheme = useResolvedColorScheme();
  const isDark = colorScheme === 'dark';
  const paperTheme = isDark ? darkTheme : lightTheme;

  return (
    <PaperProvider theme={paperTheme}>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <AuthProvider>
          <LocationProvider>
            <AuthGate />
          </LocationProvider>
        </AuthProvider>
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
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
