import React from "react";
import { StyleSheet } from "react-native";
import { Banner, useTheme, type MD3Theme } from "react-native-paper";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

const OfflineBanner: React.FC = () => {
  const isOnline = useNetworkStatus();
  const theme = useTheme<MD3Theme>();

  return (
    <Banner
      visible={!isOnline}
      icon="wifi-off"
      style={[styles.banner, { backgroundColor: theme.colors.errorContainer }]}
      actions={[]}
    >
      You're offline. Some features may be unavailable.
    </Banner>
  );
};

const styles = StyleSheet.create({
  banner: {
    paddingVertical: 0,
  },
});

export default OfflineBanner;