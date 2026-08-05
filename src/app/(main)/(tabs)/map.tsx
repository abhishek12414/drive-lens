import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
} from "react-native";
import {
  Appbar,
  Chip,
  Text,
  Card,
  IconButton,
  Button,
  FAB,
  TextInput,
  Dialog,
  Portal,
  Snackbar,
  Surface,
  useTheme,
  type MD3Theme,
} from "react-native-paper";

import { useFocusEffect } from "expo-router/react-navigation";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import LeafletMap, { type MapMarker } from "@/components/LeafletMap";
import VehiclePlateGate from "@/components/VehiclePlateGate";
import { useLocation } from "@/context/LocationContext";
import { useAuth } from "@/context/AuthContext";
import { formatDistance, getDistanceKm } from "@/helpers/geo";
import { subscribeToLiveUsers, getUserProfile } from "@/api/users";
import { createDrivingEvent, subscribeToDrivingEvents } from "@/api/driving";
import { type UserProfile, type DrivingEvent } from "@/interface/alert";

const DRIVING_EVENT_TYPES = [
  { key: "accident", label: "Accident", icon: "car-emergency", color: "#DC2626" },
  { key: "rash_driving", label: "Rash Driving", icon: "car-speed-limiter", color: "#F59E0B" },
  { key: "riding_behavior", label: "Riding Behavior", icon: "alert-circle", color: "#3B82F6" },
] as const;

type DrivingEventType = (typeof DRIVING_EVENT_TYPES)[number]["key"];

export default function MapScreen() {
  const theme = useTheme<MD3Theme>();
  const { location, error } = useLocation();
  const { user } = useAuth();

  const [liveUsers, setLiveUsers] = useState<UserProfile[]>([]);
  const [drivingEvents, setDrivingEvents] = useState<DrivingEvent[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<DrivingEvent | null>(null);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reportPlate, setReportPlate] = useState("");
  const [reportType, setReportType] = useState<DrivingEventType>("accident");
  const [reportDescription, setReportDescription] = useState("");
  const [reportSending, setReportSending] = useState(false);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "" });
  const [showEvents, setShowEvents] = useState(false);
  const [myVehiclePlate, setMyVehiclePlate] = useState<string | null>(null);
  const [plateDialogVisible, setPlateDialogVisible] = useState(false);

  // Fetch current user's vehicle plate
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getUserProfile(user.uid)
        .then((profile) => {
          setMyVehiclePlate(profile?.vehiclePlate || "");
        })
        .catch(() => {});
    }, [user]),
  );

  // Subscribe to live users
  useEffect(() => {
    return subscribeToLiveUsers(
      (users) => {
        setLiveUsers(users.filter((u) => u.uid !== user?.uid));
      },
      () => {}
    );
  }, [user]);

  // Subscribe to recent driving events
  useEffect(() => {
    return subscribeToDrivingEvents(
      50,
      (events) => setDrivingEvents(events),
      () => {}
    );
  }, []);

  const eventTypeConfig: Record<string, { icon: string; color: string; label: string }> = {
    accident: { icon: "car-emergency", color: "#DC2626", label: "Accident" },
    rash_driving: { icon: "car-speed-limiter", color: "#F59E0B", label: "Rash Driving" },
    riding_behavior: { icon: "alert-circle", color: "#3B82F6", label: "Riding Behavior" },
  };

  // Build map markers from live users and driving events
  const mapMarkers: MapMarker[] = [
    ...liveUsers
      .filter((u) => u.location)
      .map((u) => ({
        id: u.uid,
        latitude: u.location!.latitude,
        longitude: u.location!.longitude,
        title: u.nickName || u.displayName || "Driver",
        subtitle: u.vehiclePlate || "No plate",
        color: "#208AEF",
        type: "driver" as const,
      })),
    ...drivingEvents
      .filter((e) => e.location)
      .slice(0, 20)
      .map((e) => {
        const cfg = eventTypeConfig[e.type] || eventTypeConfig.accident;
        return {
          id: `event-${e.id}`,
          latitude: e.location.latitude,
          longitude: e.location.longitude,
          title: `${cfg.label} — ${e.vehiclePlate}`,
          subtitle: e.description || "No details",
          color: cfg.color,
          type: "event" as const,
        };
      }),
  ];

  const handleMarkerPress = useCallback(
    (markerId: string) => {
      if (markerId.startsWith("event-")) {
        const eventId = markerId.replace("event-", "");
        const event = drivingEvents.find((e) => e.id === eventId);
        setSelectedEvent(event || null);
        setSelectedUser(null);
      } else {
        const u = liveUsers.find((u) => u.uid === markerId);
        setSelectedUser(u || null);
        setSelectedEvent(null);
      }
    },
    [liveUsers, drivingEvents]
  );

  const handleMapPress = useCallback(() => {
    setSelectedUser(null);
    setSelectedEvent(null);
  }, []);

  const handleReportEvent = async () => {
    if (!user || !location || !reportPlate.trim()) return;
    try {
      setReportSending(true);
      await createDrivingEvent({
        vehiclePlate: reportPlate.trim().toUpperCase(),
        reportedBy: user.uid,
        reporterName:
          user.displayName || user.email?.split("@")[0] || "Driver",
        type: reportType,
        description: reportDescription.trim(),
        location: { latitude: location.latitude, longitude: location.longitude },
      });
      setShowReportDialog(false);
      setReportPlate("");
      setReportDescription("");
      setSnackbar({ visible: true, message: "Driving event reported!" });
    } catch {
      setSnackbar({ visible: true, message: "Failed to report. Try again." });
    } finally {
      setReportSending(false);
    }
  };

  const openReportForUser = (u: UserProfile) => {
    setReportPlate(u.vehiclePlate || "");
    setSelectedUser(null);
    setShowReportDialog(true);
  };

  if (error && !location) {
    return (
      <View
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.errorContainer}>
          <Surface
            style={[
              styles.errorIconCircle,
              { backgroundColor: theme.colors.errorContainer },
            ]}
            elevation={0}
          >
            <MaterialCommunityIcons
              name="map-marker-off"
              size={48}
              color={theme.colors.error}
            />
          </Surface>
          <Text
            variant="titleMedium"
            style={[styles.errorTitle, { color: theme.colors.onSurface }]}
          >
            Location Access Required
          </Text>
          <Text
            variant="bodyMedium"
            style={[styles.errorSubtitle, { color: theme.colors.onSurfaceVariant }]}
          >
            Please enable location permissions in your device settings to see
            the live map.
          </Text>
        </View>
      </View>
    );
  }

  const defaultRegion = {
    latitude: location?.latitude ?? -1.2921,
    longitude: location?.longitude ?? 36.8219,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.background}
      />

      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        statusBarHeight={0}
        elevated={false}
      >
        <Appbar.Content title="Live Map" titleStyle={styles.headerTitle} />
        <Appbar.Action
          icon={showEvents ? "map" : "format-list-bulleted"}
          onPress={() => setShowEvents(!showEvents)}
          iconColor={theme.colors.onSurface}
        />
      </Appbar.Header>

      {/* Live drivers count */}
      <View style={styles.liveBar}>
        <View style={styles.liveDot} />
        <Text variant="labelMedium" style={{ color: theme.colors.onSurface }}>
          {liveUsers.length} driver{liveUsers.length !== 1 ? "s" : ""} live nearby
        </Text>
      </View>

      {showEvents ? (
        <ScrollView
          style={styles.listContainer}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          <Text
            variant="titleSmall"
            style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
          >
            Recent Driving Events
          </Text>
          {drivingEvents.length === 0 ? (
            <View style={styles.emptyList}>
              <MaterialCommunityIcons
                name="car-info"
                size={40}
                color={theme.colors.onSurfaceVariant}
              />
              <Text
                variant="bodyMedium"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                No driving events reported yet
              </Text>
            </View>
          ) : (
            drivingEvents.map((event) => {
              const cfg = eventTypeConfig[event.type] || eventTypeConfig.accident;
              return (
                <Card
                  key={event.id}
                  style={[
                    styles.eventCard,
                    { backgroundColor: theme.colors.surface },
                  ]}
                  mode="elevated"
                >
                  <Card.Title
                    title={event.vehiclePlate}
                    subtitle={`${cfg.label} — ${event.description || "No details"}`}
                    left={(props) => (
                      <IconButton
                        {...props}
                        icon={cfg.icon}
                        iconColor={cfg.color}
                      />
                    )}
                    right={() => (
                      <Text
                        variant="labelSmall"
                        style={{
                          color: theme.colors.onSurfaceVariant,
                          paddingRight: 16,
                        }}
                      >
                        {getTimeAgo(event.createdAt)}
                      </Text>
                    )}
                  />
                </Card>
              );
            })
          )}
        </ScrollView>
      ) : (
        <View style={styles.mapContainer}>
          <LeafletMap
            latitude={defaultRegion.latitude}
            longitude={defaultRegion.longitude}
            markers={mapMarkers}
            onMarkerPress={handleMarkerPress}
            onMapPress={handleMapPress}
          />

          {/* Selected driver card */}
          {selectedUser && (
            <Card
              style={[
                styles.bottomCard,
                { backgroundColor: theme.colors.surface },
              ]}
              mode="elevated"
            >
              <Card.Title
                title={selectedUser.nickName || selectedUser.displayName || "Driver"}
                subtitle={
                  selectedUser.vehiclePlate
                    ? `${selectedUser.vehiclePlate}${location && selectedUser.location ? ` • ${formatDistance(getDistanceKm(location, selectedUser.location))}` : ""}`
                    : location && selectedUser.location
                      ? formatDistance(getDistanceKm(location, selectedUser.location))
                      : ""
                }
                left={(props) => (
                  <IconButton
                    {...props}
                    icon="car-hatchback"
                    iconColor={theme.colors.primary}
                  />
                )}
                right={(props) => (
                  <View style={{ flexDirection: "row" }}>
                    {selectedUser.vehiclePlate ? (
                      <IconButton
                        {...props}
                        icon="alert-circle-outline"
                        iconColor="#F59E0B"
                        onPress={() => openReportForUser(selectedUser)}
                      />
                    ) : null}
                    <IconButton
                      {...props}
                      icon="close"
                      onPress={() => setSelectedUser(null)}
                    />
                  </View>
                )}
              />
              {/* Vehicle & driver details */}
              <Card.Content style={styles.detailContent}>
                {selectedUser.vehiclePlate ? (
                  <View style={styles.detailRow}>
                    <MaterialCommunityIcons name="car" size={18} color={theme.colors.onSurfaceVariant} />
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>
                      {selectedUser.vehiclePlate}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons name="account" size={18} color={theme.colors.onSurfaceVariant} />
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>
                    {selectedUser.displayName || selectedUser.nickName || "Unknown"}
                  </Text>
                </View>
                {selectedUser.gender ? (
                  <View style={styles.detailRow}>
                    <MaterialCommunityIcons name="gender-male-female" size={18} color={theme.colors.onSurfaceVariant} />
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurface, textTransform: "capitalize" }}>
                      {selectedUser.gender}{selectedUser.age ? `, ${selectedUser.age} yrs` : ""}
                    </Text>
                  </View>
                ) : null}
                {location && selectedUser.location ? (
                  <View style={styles.detailRow}>
                    <MaterialCommunityIcons name="map-marker-distance" size={18} color={theme.colors.onSurfaceVariant} />
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>
                      {formatDistance(getDistanceKm(location, selectedUser.location))}
                    </Text>
                  </View>
                ) : null}
              </Card.Content>
            </Card>
          )}

          {/* Selected driving event card */}
          {selectedEvent && (
            <Card
              style={[
                styles.bottomCard,
                { backgroundColor: theme.colors.surface },
              ]}
              mode="elevated"
            >
              <Card.Title
                title={selectedEvent.vehiclePlate}
                subtitle={`${(eventTypeConfig[selectedEvent.type] || eventTypeConfig.accident).label} — reported by ${selectedEvent.reporterName}`}
                left={(props) => (
                  <IconButton
                    {...props}
                    icon={(eventTypeConfig[selectedEvent.type] || eventTypeConfig.accident).icon}
                    iconColor={(eventTypeConfig[selectedEvent.type] || eventTypeConfig.accident).color}
                  />
                )}
                right={(props) => (
                  <IconButton
                    {...props}
                    icon="close"
                    onPress={() => setSelectedEvent(null)}
                  />
                )}
              />
              {selectedEvent.description ? (
                <Card.Content>
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    {selectedEvent.description}
                  </Text>
                </Card.Content>
              ) : null}
            </Card>
          )}
        </View>
      )}

      {/* Report driving behavior FAB — hide when a marker card is open */}
      {!selectedUser && !selectedEvent && (
        <FAB
          icon="car-emergency"
          style={[styles.fab, { backgroundColor: "#F59E0B" }]}
          color="#fff"
          onPress={() => {
            if (!myVehiclePlate) {
              setPlateDialogVisible(true);
              return;
            }
            setReportPlate("");
            setShowReportDialog(true);
          }}
          label="Report"
          size="small"
        />
      )}

      <VehiclePlateGate
        mode="dialog"
        message="Add your vehicle registration number in your profile to report driving behavior."
        visible={plateDialogVisible}
        onDismiss={() => setPlateDialogVisible(false)}
      />

      {/* Report Dialog */}
      <Portal>
        <Dialog
          visible={showReportDialog}
          onDismiss={() => setShowReportDialog(false)}
        >
          <Dialog.Title>Report Driving Behavior</Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <TextInput
              mode="outlined"
              label="Vehicle Registration No."
              value={reportPlate}
              onChangeText={setReportPlate}
              autoCapitalize="characters"
              placeholder="e.g. KCQ 820J"
              outlineStyle={{ borderRadius: 12 }}
              style={{ marginBottom: 12 }}
            />

            <Text variant="titleSmall" style={{ marginBottom: 8, fontWeight: "600" }}>
              Event Type
            </Text>
            <View style={styles.reportTypeRow}>
              {DRIVING_EVENT_TYPES.map((t) => (
                <Chip
                  key={t.key}
                  icon={t.icon}
                  selected={reportType === t.key}
                  onPress={() => setReportType(t.key)}
                  style={styles.reportTypeChip}
                  compact
                >
                  {t.label}
                </Chip>
              ))}
            </View>

            <TextInput
              mode="outlined"
              label="Description (optional)"
              value={reportDescription}
              onChangeText={setReportDescription}
              multiline
              numberOfLines={3}
              maxLength={280}
              outlineStyle={{ borderRadius: 12 }}
              style={{ marginTop: 12 }}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowReportDialog(false)}>Cancel</Button>
            <Button
              mode="contained"
              onPress={handleReportEvent}
              loading={reportSending}
              disabled={!reportPlate.trim() || reportSending}
            >
              Report
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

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

function getTimeAgo(date: Date) {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: "700",
  },
  liveBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22C55E",
  },
  mapContainer: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 80,
    gap: 10,
  },
  sectionTitle: {
    fontWeight: "700",
    marginBottom: 4,
  },
  emptyList: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 80,
    gap: 10,
  },
  eventCard: {
    borderRadius: 14,
  },
  bottomCard: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 16,
  },
  detailContent: {
    paddingBottom: 16,
    gap: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 80,
    borderRadius: 28,
  },
  dialogContent: {
    gap: 4,
  },
  reportTypeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  reportTypeChip: {
    borderRadius: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  errorIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  errorTitle: {
    fontWeight: "700",
  },
  errorSubtitle: {
    textAlign: "center",
    lineHeight: 22,
  },
});