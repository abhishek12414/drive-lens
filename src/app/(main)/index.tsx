import React, { useEffect, useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  RefreshControl,
  StatusBar,
  Pressable,
  Linking,
} from "react-native";
import {
  Button,
  Chip,
  Text,
  Surface,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { subscribeToAlerts } from "@/api/alerts";
import { getUserProfile } from "@/api/users";
import { appName } from "@/constants";
import { ALERT_TYPE_CONFIG, type AlertType } from "@/constants/alertTypes";
import { type AlertData } from "@/interface/alert";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";

const RECENT_LIMIT = 5;

export default function HomeScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const { broadcastRadius } = useSettings();
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [nickName, setNickName] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");

  // Subscribe to alerts
  useEffect(() => {
    return subscribeToAlerts(
      RECENT_LIMIT,
      (items) => {
        setAlerts(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
  }, []);

  // Fetch user profile on focus
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getUserProfile(user.uid)
        .then((profile) => {
          if (profile) {
            setNickName(profile.nickName || "");
            setVehiclePlate(profile.vehiclePlate || "");
          }
        })
        .catch(() => {});
    }, [user])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? "s" : ""} ago`;
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.background}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Header: Drive Lens + SOS */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <MaterialCommunityIcons
              name="steering"
              size={28}
              color={theme.colors.primary}
            />
            <View>
              <Text
                variant="titleMedium"
                style={[styles.brandName, { color: theme.colors.onSurface }]}
              >
                {appName}
              </Text>
              <Text
                variant="labelSmall"
                style={{ color: theme.colors.primary }}
              >
                Connect your Commute
              </Text>
            </View>
          </View>
          <Button
            mode="contained"
            icon="alert"
            buttonColor="#EF4444"
            textColor="#fff"
            compact
            style={styles.sosButton}
            labelStyle={styles.sosLabel}
            onPress={() => Linking.openURL("tel:999")}
          >
            SOS
          </Button>
        </View>

        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text variant="headlineMedium" style={styles.greetingText}>
            Hey, {nickName || "Driver"} 👋
          </Text>
          {vehiclePlate !== "" && (
            <View style={styles.plateRow}>
              <MaterialCommunityIcons
                name="car-side"
                size={18}
                color={theme.colors.onSurfaceVariant}
              />
              <Text
                variant="bodyMedium"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                {vehiclePlate}
              </Text>
            </View>
          )}
        </View>

        {/* Quick Action Cards */}
        <View style={styles.quickActions}>
          <Pressable
            style={styles.quickCardWrapper}
            onPress={() => router.navigate("/(main)/broadcast")}
          >
            <Surface
              style={[
                styles.quickCard,
                { backgroundColor: theme.colors.primary },
              ]}
              elevation={2}
            >
              <MaterialCommunityIcons
                name="access-point"
                size={28}
                color="#fff"
              />
              <Text variant="titleMedium" style={styles.quickCardTitle}>
                Broadcasts
              </Text>
              <Text variant="bodySmall" style={styles.quickCardSub}>
                Alerts within {broadcastRadius}km
              </Text>
            </Surface>
          </Pressable>

          <Pressable
            style={styles.quickCardWrapper}
            onPress={() => router.navigate("/(main)/chats")}
          >
            <Surface
              style={[
                styles.quickCard,
                styles.quickCardOutlined,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.outlineVariant,
                },
              ]}
              elevation={1}
            >
              <MaterialCommunityIcons
                name="chat-outline"
                size={28}
                color={theme.colors.primary}
              />
              <Text
                variant="titleMedium"
                style={[
                  styles.quickCardTitleDark,
                  { color: theme.colors.onSurface },
                ]}
              >
                Messages
              </Text>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Chat with drivers
              </Text>
            </Surface>
          </Pressable>
        </View>

        {/* Recent Broadcasts */}
        <View style={styles.recentHeader}>
          <View style={styles.recentHeaderLeft}>
            <MaterialCommunityIcons
              name="access-point"
              size={20}
              color={theme.colors.onSurface}
            />
            <Text
              variant="titleMedium"
              style={[styles.recentTitle, { color: theme.colors.onSurface }]}
            >
              Recent Broadcasts
            </Text>
          </View>
          <Pressable onPress={() => router.navigate("/(main)/broadcast")}>
            <Text
              variant="labelMedium"
              style={{ color: theme.colors.primary }}
            >
              See all
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.recentList}>
            {[1, 2].map((i) => (
              <Surface
                key={i}
                style={[
                  styles.skeletonCard,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
                elevation={0}
              >
                <View
                  style={[
                    styles.skeletonLine,
                    styles.skeletonLong,
                    { backgroundColor: theme.colors.outline },
                  ]}
                />
                <View style={styles.skeletonRow}>
                  <View
                    style={[
                      styles.skeletonLine,
                      styles.skeletonShort,
                      { backgroundColor: theme.colors.outline },
                    ]}
                  />
                  <View
                    style={[
                      styles.skeletonLine,
                      styles.skeletonChip,
                      { backgroundColor: theme.colors.outline },
                    ]}
                  />
                </View>
              </Surface>
            ))}
          </View>
        ) : alerts.length === 0 ? (
          <Surface
            style={[
              styles.emptyCard,
              { backgroundColor: theme.colors.surfaceVariant + "40" },
            ]}
            elevation={0}
          >
            <MaterialCommunityIcons
              name="broadcast-off"
              size={32}
              color={theme.colors.onSurfaceVariant}
            />
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              No recent broadcasts nearby
            </Text>
          </Surface>
        ) : (
          <View style={styles.recentList}>
            {alerts.map((item) => {
              const config = ALERT_TYPE_CONFIG[item.type as AlertType];
              return (
                <Surface
                  key={item.id}
                  style={[
                    styles.broadcastCard,
                    { backgroundColor: theme.colors.surface },
                  ]}
                  elevation={1}
                >
                  <View style={styles.broadcastContent}>
                    <Text
                      variant="bodyMedium"
                      style={{ color: theme.colors.onSurface }}
                      numberOfLines={1}
                    >
                      {item.message}
                    </Text>
                    <View style={styles.broadcastFooter}>
                      <Text
                        variant="labelSmall"
                        style={{ color: theme.colors.onSurfaceVariant }}
                      >
                        {item.userDisplayName || "Anonymous"}
                      </Text>
                      <Text
                        variant="labelSmall"
                        style={{ color: theme.colors.onSurfaceVariant }}
                      >
                        {getTimeAgo(item.createdAt)}
                      </Text>
                    </View>
                  </View>
                  <Chip
                    compact
                    style={[
                      styles.typeChip,
                      { backgroundColor: (config?.color ?? "#6B7280") + "18" },
                    ]}
                    textStyle={[
                      styles.typeChipText,
                      { color: config?.color ?? "#6B7280" },
                    ]}
                  >
                    {config?.label ?? "alert"}
                  </Chip>
                </Surface>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandName: {
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  sosButton: {
    borderRadius: 20,
  },
  sosLabel: {
    fontWeight: "700",
    fontSize: 14,
  },
  /* Greeting */
  greetingSection: {
    paddingTop: 8,
    paddingBottom: 4,
    gap: 4,
  },
  greetingText: {
    fontWeight: "700",
  },
  plateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  /* Quick Actions */
  quickActions: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 16,
  },
  quickCardWrapper: {
    flex: 1,
  },
  quickCard: {
    borderRadius: 16,
    padding: 16,
    gap: 6,
    minHeight: 130,
  },
  quickCardOutlined: {
    borderWidth: 1,
  },
  quickCardTitle: {
    fontWeight: "700",
    color: "#fff",
    marginTop: 4,
  },
  quickCardTitleDark: {
    fontWeight: "700",
    marginTop: 4,
  },
  quickCardSub: {
    color: "rgba(255,255,255,0.8)",
  },
  /* Recent Broadcasts */
  recentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 10,
  },
  recentHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  recentTitle: {
    fontWeight: "700",
  },
  recentList: {
    gap: 10,
  },
  broadcastCard: {
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  broadcastContent: {
    flex: 1,
    gap: 4,
  },
  broadcastFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  typeChip: {
    height: 28,
    borderRadius: 14,
  },
  typeChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  /* Empty / Skeleton */
  emptyCard: {
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  skeletonCard: {
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  skeletonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  skeletonLine: {
    height: 12,
    borderRadius: 6,
  },
  skeletonLong: {
    width: "75%",
  },
  skeletonShort: {
    width: "35%",
  },
  skeletonChip: {
    width: 60,
  },
});