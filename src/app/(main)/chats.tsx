import React from "react";
import { StyleSheet, View, StatusBar } from "react-native";
import { Appbar, Text, Surface, useTheme, type MD3Theme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

export default function ChatsScreen() {
  const theme = useTheme<MD3Theme>();

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.background}
      />

      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        elevated={false}
      >
        <Appbar.Content title="Chats" titleStyle={styles.headerTitle} />
      </Appbar.Header>

      <View style={styles.emptyContainer}>
        <Surface
          style={[
            styles.emptyIconCircle,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
          elevation={0}
        >
          <MaterialCommunityIcons
            name="chat-outline"
            size={48}
            color={theme.colors.onSurfaceVariant}
          />
        </Surface>
        <Text
          variant="titleMedium"
          style={[styles.emptyTitle, { color: theme.colors.onSurface }]}
        >
          No conversations yet
        </Text>
        <Text
          variant="bodyMedium"
          style={[styles.emptySubtext, { color: theme.colors.onSurfaceVariant }]}
        >
          Start chatting with nearby drivers to coordinate on the road
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontWeight: "700",
  },
  emptySubtext: {
    textAlign: "center",
    lineHeight: 21,
  },
});