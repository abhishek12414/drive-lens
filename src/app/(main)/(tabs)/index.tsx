import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useFocusEffect } from "expo-router/react-navigation";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from "react-native";
import {
  Button,
  Chip,
  Dialog,
  Portal,
  Snackbar,
  Surface,
  Text,
  TextInput,
  useTheme,
  type MD3Theme,
} from "react-native-paper";

import { subscribeToAlerts } from "@/api/alerts";
import { createSOS, subscribeToActiveSOS } from "@/api/sos";
import { getUserProfile } from "@/api/users";
import SOSPopup from "@/components/SOSPopup";
import { appName } from "@/constants";
import { ALERT_TYPE_CONFIG, type AlertType } from "@/constants/alertTypes";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "@/context/LocationContext";
import { useSettings } from "@/context/SettingsContext";
import { getDistanceKm } from "@/helpers/geo";
import { type AlertData, type SOSData } from "@/interface/alert";

const RECENT_LIMIT = 5;

export default function HomeScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const { location } = useLocation();
  const { broadcastRadius } = useSettings();
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [nickName, setNickName] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [sosDialogVisible, setSOSDialogVisible] = useState(false);
  const [sosMessage, setSOSMessage] = useState("");
  const [sosSending, setSOSSending] = useState(false);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "" });
  const [nearbySOS, setNearbySOS] = useState<SOSData | null>(null);
  const [sosPopupVisible, setSOSPopupVisible] = useState(false);
  const [dismissedSOSIds, setDismissedSOSIds] = useState<Set<string>>(
    new Set(),
  );
  const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(null);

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
      },
    );
  }, []);

  // Subscribe to active SOS alerts and show popup for nearby ones
  useEffect(() => {
    return subscribeToActiveSOS(
      (items) => {
        if (!location || !user) return;
        // Find first SOS within 10km that is not from this user and not dismissed
        const nearby = items.find(
          (s) =>
            s.userId !== user.uid &&
            !dismissedSOSIds.has(s.id) &&
            s.location &&
            getDistanceKm(location, s.location) <= 10,
        );
        if (nearby) {
          setNearbySOS(nearby);
          setSOSPopupVisible(true);
        }
      },
      () => {},
    );
  }, [location, user, dismissedSOSIds]);

  const handleTriggerSOS = async () => {
    if (!user || !location) return;
    try {
      setSOSSending(true);
      await createSOS({
        userId: user.uid,
        userDisplayName:
          user.displayName || user.email?.split("@")[0] || "Driver",
        vehiclePlate: vehiclePlate,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        message: sosMessage.trim(),
      });
      setSOSDialogVisible(false);
      setSOSMessage("");
      setSnackbar({
        visible: true,
        message: "SOS alert sent to nearby drivers!",
      });
    } catch {
      setSnackbar({ visible: true, message: "Failed to send SOS. Try again." });
    } finally {
      setSOSSending(false);
    }
  };

  const handleDismissSOS = () => {
    if (nearbySOS) {
      setDismissedSOSIds((prev) => new Set(prev).add(nearbySOS.id));
    }
    setSOSPopupVisible(false);
    setNearbySOS(null);
  };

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
    }, [user]),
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
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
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
            onPress={() => setSOSDialogVisible(true)}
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
            onPress={() => router.navigate("/(main)/(tabs)/broadcast")}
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
            onPress={() => router.navigate("/(main)/(tabs)/chats")}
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
          <Pressable
            onPress={() => router.navigate("/(main)/(tabs)/broadcast")}
          >
            <Text variant="labelMedium" style={{ color: theme.colors.primary }}>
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
                <Pressable key={item.id} onPress={() => setSelectedAlert(item)}>
                  <Surface
                    style={[
                      styles.broadcastCard,
                      { backgroundColor: theme.colors.surface },
                    ]}
                    elevation={1}
                  >
                    <View style={styles.broadcastTopRow}>
                      <Text
                        variant="bodyMedium"
                        style={[styles.broadcastMsg, { color: theme.colors.onSurface }]}
                        numberOfLines={2}
                      >
                        {item.message}
                      </Text>
                      <Chip
                        compact
                        style={[
                          styles.typeChip,
                          {
                            backgroundColor: (config?.color ?? "#6B7280") + "18",
                          },
                        ]}
                        textStyle={[
                          styles.typeChipText,
                          { color: config?.color ?? "#6B7280" },
                        ]}
                      >
                        {config?.label ?? "alert"}
                      </Chip>
                    </View>
                    <View style={styles.broadcastFooter}>
                      <View style={styles.broadcastFooterLeft}>
                        <MaterialCommunityIcons
                          name="car-side"
                          size={14}
                          color={theme.colors.primary}
                        />
                        <Text
                          variant="labelSmall"
                          style={[
                            styles.broadcastPlate,
                            { color: theme.colors.primary },
                          ]}
                        >
                          {item.vehiclePlate || "No Plate"}
                        </Text>
                      </View>
                      <Text
                        variant="labelSmall"
                        style={{ color: theme.colors.onSurfaceVariant }}
                      >
                        {getTimeAgo(item.createdAt)}
                      </Text>
                    </View>
                  </Surface>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* SOS Confirmation Dialog */}
      <Portal>
        <Dialog
          visible={sosDialogVisible}
          onDismiss={() => setSOSDialogVisible(false)}
        >
          <Dialog.Title style={{ color: "#EF4444", fontWeight: "800" }}>
            Trigger SOS
          </Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium" style={{ marginBottom: 12 }}>
              This will send an emergency SOS alert to all drivers within 10km
              of your location.
            </Text>
            <TextInput
              mode="outlined"
              label="Message (optional)"
              placeholder="Describe your emergency..."
              value={sosMessage}
              onChangeText={setSOSMessage}
              maxLength={200}
              outlineStyle={{ borderRadius: 12 }}
            />
            {!location && (
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.error, marginTop: 8 }}
              >
                Location not available. Enable location to send SOS.
              </Text>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSOSDialogVisible(false)}>Cancel</Button>
            <Button
              mode="contained"
              buttonColor="#EF4444"
              textColor="#fff"
              onPress={handleTriggerSOS}
              loading={sosSending}
              disabled={!location || sosSending}
            >
              Send SOS
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Broadcast Detail Dialog */}
      <Portal>
        <Dialog
          visible={!!selectedAlert}
          onDismiss={() => setSelectedAlert(null)}
          style={{ maxHeight: "80%" }}
        >
          {selectedAlert &&
            (() => {
              const alertConfig =
                ALERT_TYPE_CONFIG[selectedAlert.type as AlertType];
              return (
                <>
                  <Dialog.Title>
                    <View style={styles.detailTitleRow}>
                      <Chip
                        compact
                        style={{
                          backgroundColor:
                            (alertConfig?.color ?? "#6B7280") + "18",
                        }}
                        textStyle={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: alertConfig?.color ?? "#6B7280",
                        }}
                      >
                        {alertConfig?.label ?? "Alert"}
                      </Chip>
                    </View>
                  </Dialog.Title>
                  <Dialog.ScrollArea style={{ paddingHorizontal: 24 }}>
                    <ScrollView>
                      <Text
                        variant="bodyLarge"
                        style={{ marginBottom: 16, lineHeight: 24 }}
                      >
                        {selectedAlert.message}
                      </Text>
                      <View style={styles.detailMeta}>
                        <View style={styles.detailMetaRow}>
                          <MaterialCommunityIcons
                            name="account"
                            size={16}
                            color={theme.colors.onSurfaceVariant}
                          />
                          <Text
                            variant="bodyMedium"
                            style={{ color: theme.colors.onSurfaceVariant }}
                          >
                            {selectedAlert.userDisplayName || "Anonymous"}
                          </Text>
                        </View>
                        {selectedAlert.vehiclePlate ? (
                          <View style={styles.detailMetaRow}>
                            <MaterialCommunityIcons
                              name="car-side"
                              size={16}
                              color={theme.colors.onSurfaceVariant}
                            />
                            <Text
                              variant="bodyMedium"
                              style={{
                                color: theme.colors.primary,
                                fontWeight: "600",
                              }}
                            >
                              {selectedAlert.vehiclePlate}
                            </Text>
                          </View>
                        ) : null}
                        <View style={styles.detailMetaRow}>
                          <MaterialCommunityIcons
                            name="clock-outline"
                            size={16}
                            color={theme.colors.onSurfaceVariant}
                          />
                          <Text
                            variant="bodyMedium"
                            style={{ color: theme.colors.onSurfaceVariant }}
                          >
                            {getTimeAgo(selectedAlert.createdAt)}
                          </Text>
                        </View>
                      </View>
                    </ScrollView>
                  </Dialog.ScrollArea>
                  <Dialog.Actions>
                    <Button onPress={() => setSelectedAlert(null)}>
                      Close
                    </Button>
                  </Dialog.Actions>
                </>
              );
            })()}
        </Dialog>
      </Portal>

      {/* Nearby SOS Popup */}
      <SOSPopup
        sos={nearbySOS}
        userLocation={location}
        visible={sosPopupVisible}
        onDismiss={handleDismissSOS}
      />

      <Snackbar
        visible={snackbar.visible}
        onDismiss={() => setSnackbar({ visible: false, message: "" })}
        duration={3000}
      >
        {snackbar.message}
      </Snackbar>
    </View>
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
    gap: 6,
  },
  broadcastTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  broadcastMsg: {
    flex: 1,
  },
  broadcastFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  broadcastFooterLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  broadcastPlate: {
    fontWeight: "700",
    fontSize: 10,
  },
  typeChip: {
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
  /* Broadcast Detail Dialog */
  detailTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailMeta: {
    gap: 8,
    paddingTop: 4,
    paddingBottom: 8,
  },
  detailMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});
