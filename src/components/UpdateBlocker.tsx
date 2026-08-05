import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Text, ActivityIndicator, ProgressBar, Button } from 'react-native-paper';
import * as Updates from 'expo-updates';
import Constants, { ExecutionEnvironment } from 'expo-constants';

type UpdateState =
  | { status: 'checking' }
  | { status: 'downloading' }
  | { status: 'restarting' }
  | { status: 'error'; message: string }
  | { status: 'up-to-date' };

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

const shouldSkipUpdates =
  __DEV__ || Platform.OS === 'web' || isExpoGo || !Updates.isEnabled;

/** Blocks the UI while applying OTA updates in production builds only. */
export default function UpdateBlocker({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UpdateState>(
    shouldSkipUpdates ? { status: 'up-to-date' } : { status: 'checking' }
  );

  const checkAndApply = useCallback(async () => {
    try {
      setState({ status: 'checking' });
      const check = await Updates.checkForUpdateAsync();

      if (!check.isAvailable) {
        setState({ status: 'up-to-date' });
        return;
      }

      setState({ status: 'downloading' });
      await Updates.fetchUpdateAsync();

      setState({ status: 'restarting' });
      await Updates.reloadAsync();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Unknown error';
      setState({ status: 'error', message });
    }
  }, []);

  useEffect(() => {
    if (shouldSkipUpdates) return;
    checkAndApply();
  }, [checkAndApply]);

  if (state.status === 'up-to-date') {
    return <>{children}</>;
  }

  return (
    <View style={styles.overlay}>
      {state.status === 'checking' && (
        <>
          <ActivityIndicator size="large" />
          <Text variant="titleMedium" style={styles.text}>
            Checking for updates…
          </Text>
        </>
      )}

      {state.status === 'downloading' && (
        <>
          <ActivityIndicator size="large" />
          <Text variant="titleMedium" style={styles.text}>
            Downloading update…
          </Text>
          <ProgressBar indeterminate style={styles.progress} />
          <Text variant="bodySmall" style={styles.subtext}>
            Please wait, the app will restart automatically.
          </Text>
        </>
      )}

      {state.status === 'restarting' && (
        <>
          <ActivityIndicator size="large" />
          <Text variant="titleMedium" style={styles.text}>
            Restarting…
          </Text>
        </>
      )}

      {state.status === 'error' && (
        <>
          <Text variant="titleMedium" style={styles.text}>
            Update failed
          </Text>
          <Text variant="bodySmall" style={styles.subtext}>
            {state.message}
          </Text>
          <Button mode="contained" onPress={checkAndApply} style={styles.retryButton}>
            Retry
          </Button>
          <Button
            mode="text"
            textColor="#fff"
            onPress={() => setState({ status: 'up-to-date' })}
            style={styles.retryButton}
          >
            Continue
          </Button>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#208AEF',
    padding: 32,
    zIndex: 9999,
  },
  text: {
    color: '#fff',
    marginTop: 20,
    textAlign: 'center',
  },
  subtext: {
    color: 'rgba(255,255,255,0.7)',
    marginTop: 8,
    textAlign: 'center',
  },
  progress: {
    width: '80%',
    marginTop: 20,
    borderRadius: 4,
  },
  retryButton: {
    marginTop: 24,
  },
});
