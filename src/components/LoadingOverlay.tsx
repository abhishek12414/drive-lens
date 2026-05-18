import React from "react";
import { StyleSheet, View } from "react-native";
import { ActivityIndicator, Text, useTheme, type MD3Theme } from "react-native-paper";

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  message,
}) => {
  const theme = useTheme<MD3Theme>();

  if (!visible) return null;

  return (
    <View
      style={[styles.overlay, { backgroundColor: theme.colors.backdrop }]}
    >
      <View
        style={[
          styles.content,
          { backgroundColor: theme.colors.surface },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
        {message && (
          <Text variant="bodyMedium" style={styles.message}>
            {message}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  content: {
    padding: 32,
    borderRadius: 16,
    alignItems: "center",
    gap: 16,
    elevation: 4,
  },
  message: {
    marginTop: 8,
  },
});

export default LoadingOverlay;