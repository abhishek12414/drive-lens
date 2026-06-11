import React from "react";
import { View, StyleSheet } from "react-native";
import { Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme, type MD3Theme } from "react-native-paper";
import OfflineBanner from "@/components/OfflineBanner";

export default function MainLayout() {
  const insets = useSafeAreaInsets();
  const theme = useTheme<MD3Theme>();

  const stackScreenStyle = {
    paddingTop: insets.top,
    paddingBottom: insets.bottom,
    backgroundColor: theme.colors.background,
  };

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          animationDuration: 200,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="chat-detail"
          options={{ contentStyle: stackScreenStyle }}
        />
        <Stack.Screen
          name="new-chat"
          options={{ contentStyle: stackScreenStyle }}
        />
        <Stack.Screen
          name="edit-profile"
          options={{ contentStyle: stackScreenStyle }}
        />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});