import React, { useCallback, useState } from "react";
import { StyleSheet, View, ScrollView, StatusBar } from "react-native";
import {
  Appbar,
  Text,
  Button,
  TextInput,
  List,
  Switch,
  Divider,
  RadioButton,
  Chip,
  Dialog,
  Portal,
  Surface,
  Snackbar,
  useTheme,
  type MD3Theme,
} from "react-native-paper";

import { router } from "expo-router";
import { useFocusEffect } from "expo-router/react-navigation";
import * as WebBrowser from "expo-web-browser";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { getUserProfile, updateUserProfile, suspendVehicle } from "@/api/users";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "@/context/LocationContext";
import { useSettings } from "@/context/SettingsContext";
import { appName } from "@/constants";

const RADIUS_OPTIONS = [5, 10, 15, 20];
const TERMS_URL = "https://drivelens.app/terms";
const PRIVACY_URL = "https://drivelens.app/privacy";

export default function ProfileScreen() {
  const theme = useTheme<MD3Theme>();
  const { user, logout } = useAuth();
  const { location } = useLocation();
  const {
    themeMode,
    updateThemeMode,
    notificationsEnabled,
    updateNotifications,
    broadcastRadius,
    updateBroadcastRadius,
  } = useSettings();

  const [nickName, setNickName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [plateDialogVisible, setPlateDialogVisible] = useState(false);
  const [suspendDialogVisible, setSuspendDialogVisible] = useState(false);
  const [suspending, setSuspending] = useState(false);
  const [plateInput, setPlateInput] = useState("");
  const [plateSaving, setPlateSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "" });
  const [locationUpdatedAt] = useState(() => new Date());

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getUserProfile(user.uid)
        .then((profile) => {
          if (profile) {
            setNickName(profile.nickName || "");
            setAge(profile.age ? String(profile.age) : "");
            setGender(profile.gender || "");
            setVehiclePlate(profile.vehiclePlate || "");
          }
        })
        .catch(() => {});
    }, [user])
  );

  const handleSavePlate = async () => {
    if (!user || !plateInput.trim()) return;
    try {
      setPlateSaving(true);
      await updateUserProfile(user.uid, {
        vehiclePlate: plateInput.trim().toUpperCase(),
      });
      setVehiclePlate(plateInput.trim().toUpperCase());
      setPlateDialogVisible(false);
      setPlateInput("");
      setSnackbar({ visible: true, message: "Registration plate updated" });
    } catch {
      setSnackbar({ visible: true, message: "Failed to update plate" });
    } finally {
      setPlateSaving(false);
    }
  };

  const handleSuspendVehicle = async () => {
    if (!user) return;
    try {
      setSuspending(true);
      await suspendVehicle(user.uid);
      setVehiclePlate("");
      setSuspendDialogVisible(false);
      setSnackbar({ visible: true, message: "Vehicle registration cleared" });
    } catch {
      setSnackbar({ visible: true, message: "Failed to suspend vehicle" });
    } finally {
      setSuspending(false);
    }
  };

  const handleLogout = async () => {
    setLogoutDialogVisible(false);
    try {
      await logout();
    } catch {
      setSnackbar({ visible: true, message: "Failed to log out" });
    }
  };

  const handleOpenUrl = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      setSnackbar({ visible: true, message: "Could not open link" });
    }
  };

  const genderLabel =
    gender === "male"
      ? "male"
      : gender === "female"
        ? "female"
        : gender === "other"
          ? "other"
          : "";

  const formatTimestamp = (date: Date) => {
    const d = date;
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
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
        <Appbar.Content title="My Profile" titleStyle={styles.headerTitle} />
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <Surface
          style={[styles.profileCard, { backgroundColor: theme.colors.surface }]}
          elevation={1}
        >
          <View style={styles.profileRow}>
            {/* Car avatar */}
            <View
              style={[
                styles.carAvatarCircle,
                { backgroundColor: theme.colors.primary + "15" },
              ]}
            >
              <MaterialCommunityIcons
                name="car-hatchback"
                size={32}
                color={theme.colors.primary}
              />
            </View>

            {/* Info */}
            <View style={styles.profileInfo}>
              <Text
                variant="titleLarge"
                style={[styles.profileName, { color: theme.colors.onSurface }]}
              >
                {nickName || "Driver"}
              </Text>
              {user?.email && (
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant }}
                >
                  {user.email}
                </Text>
              )}
              <Text
                variant="bodyMedium"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                {genderLabel}
                {genderLabel && age ? " · " : ""}
                {age ? `${age} yrs` : ""}
              </Text>
              {vehiclePlate !== "" && (
                <Chip
                  icon="car-side"
                  compact
                  style={[
                    styles.plateChip,
                    { backgroundColor: theme.colors.primary + "18" },
                  ]}
                  textStyle={[
                    styles.plateChipText,
                    { color: theme.colors.primary },
                  ]}
                >
                  {vehiclePlate}
                </Chip>
              )}
            </View>

            {/* Edit button */}
            <Button
              mode="outlined"
              icon="pencil"
              compact
              onPress={() => router.push("/(main)/edit-profile")}
              style={styles.editButton}
              labelStyle={styles.editButtonLabel}
            >
              Edit
            </Button>
          </View>
        </Surface>

        {/* Vehicle Registration */}
        <Surface
          style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}
          elevation={1}
        >
          <View style={styles.vehicleRow}>
            <View style={styles.vehicleInfo}>
              <Text
                variant="titleSmall"
                style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
              >
                Vehicle Registration
              </Text>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Change your linked registration plate
              </Text>
            </View>
            <View style={styles.vehicleActions}>
              <Button
                mode="outlined"
                icon="autorenew"
                compact
                onPress={() => {
                  setPlateInput(vehiclePlate);
                  setPlateDialogVisible(true);
                }}
                style={styles.changeButton}
                labelStyle={styles.changeButtonLabel}
              >
                Change
              </Button>
              {vehiclePlate !== "" && (
                <Button
                  mode="outlined"
                  icon="car-off"
                  compact
                  onPress={() => setSuspendDialogVisible(true)}
                  style={[styles.changeButton, { borderColor: theme.colors.error }]}
                  labelStyle={styles.changeButtonLabel}
                  textColor={theme.colors.error}
                >
                  Suspend
                </Button>
              )}
            </View>
          </View>
        </Surface>

        {/* My Location */}
        <Surface
          style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}
          elevation={1}
        >
          <View style={styles.locationHeader}>
            <MaterialCommunityIcons
              name="crosshairs-gps"
              size={20}
              color={theme.colors.onSurface}
            />
            <Text
              variant="titleSmall"
              style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
            >
              My Location
            </Text>
          </View>
          <Text
            variant="bodySmall"
            style={{ color: theme.colors.onSurfaceVariant, lineHeight: 20 }}
          >
            Share your location to receive nearby broadcasts and be
            discoverable to other drivers
          </Text>
          <Text
            variant="labelSmall"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            Last updated: {location ? formatTimestamp(locationUpdatedAt) : "Not available"}
          </Text>
        </Surface>

        {/* Appearance */}
        <View
          style={[
            styles.section,
            { backgroundColor: theme.colors.surfaceVariant + "40" },
          ]}
        >
          <Text
            variant="titleSmall"
            style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
          >
            Appearance
          </Text>
          <RadioButton.Group
            onValueChange={(value) =>
              updateThemeMode(value as "system" | "light" | "dark")
            }
            value={themeMode}
          >
            <RadioButton.Item label="System default" value="system" />
            <RadioButton.Item label="Light" value="light" />
            <RadioButton.Item label="Dark" value="dark" />
          </RadioButton.Group>
        </View>

        {/* Preferences */}
        <View
          style={[
            styles.section,
            { backgroundColor: theme.colors.surfaceVariant + "40" },
          ]}
        >
          <Text
            variant="titleSmall"
            style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
          >
            Preferences
          </Text>

          <List.Item
            title="Notifications"
            description="Receive alerts from nearby drivers"
            right={() => (
              <Switch
                value={notificationsEnabled}
                onValueChange={updateNotifications}
              />
            )}
          />

          <Divider />

          <View style={styles.radiusSetting}>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurface }}
            >
              Default Broadcast Radius
            </Text>
            <View style={styles.radiusRow}>
              {RADIUS_OPTIONS.map((r) => (
                <Chip
                  key={r}
                  selected={broadcastRadius === r}
                  onPress={() => updateBroadcastRadius(r)}
                  compact
                >
                  {r}km
                </Chip>
              ))}
            </View>
          </View>
        </View>

        {/* About */}
        <View
          style={[
            styles.section,
            { backgroundColor: theme.colors.surfaceVariant + "40" },
          ]}
        >
          <Text
            variant="titleSmall"
            style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
          >
            About
          </Text>
          <List.Item
            title={appName}
            description="Version 1.0.0"
            left={(props) => (
              <List.Icon {...props} icon="information-outline" />
            )}
          />
          <Divider />
          <List.Item
            title="Terms of Service"
            left={(props) => (
              <List.Icon {...props} icon="file-document-outline" />
            )}
            right={(props) => (
              <List.Icon {...props} icon="chevron-right" />
            )}
            onPress={() => handleOpenUrl(TERMS_URL)}
          />
          <Divider />
          <List.Item
            title="Privacy Policy"
            left={(props) => (
              <List.Icon {...props} icon="shield-check-outline" />
            )}
            right={(props) => (
              <List.Icon {...props} icon="chevron-right" />
            )}
            onPress={() => handleOpenUrl(PRIVACY_URL)}
          />
        </View>

        {/* Logout */}
        <Button
          mode="outlined"
          onPress={() => setLogoutDialogVisible(true)}
          icon="logout"
          textColor={theme.colors.error}
          style={[styles.logoutButton, { borderColor: theme.colors.error }]}
          contentStyle={styles.logoutContent}
        >
          Log Out
        </Button>
      </ScrollView>

      <Portal>
        {/* Vehicle Plate Dialog */}
        <Dialog
          visible={plateDialogVisible}
          onDismiss={() => setPlateDialogVisible(false)}
        >
          <Dialog.Title>Vehicle Registration</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium" style={{ marginBottom: 12 }}>
              This is your primary contact link. Update every time you change
              your ride.
            </Text>
            <TextInput
              label="Registration Plate"
              value={plateInput}
              onChangeText={setPlateInput}
              mode="outlined"
              autoCapitalize="characters"
              placeholder="e.g. KCQ 820J"
              outlineStyle={{ borderRadius: 12 }}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setPlateDialogVisible(false)}>Cancel</Button>
            <Button
              onPress={handleSavePlate}
              loading={plateSaving}
              disabled={!plateInput.trim() || plateSaving}
            >
              Save
            </Button>
          </Dialog.Actions>
        </Dialog>

        {/* Suspend Vehicle Dialog */}
        <Dialog
          visible={suspendDialogVisible}
          onDismiss={() => setSuspendDialogVisible(false)}
        >
          <Dialog.Title>Suspend Vehicle</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              This will clear your vehicle registration plate ({vehiclePlate}).
              You will need to re-enter it when you use a vehicle again.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSuspendDialogVisible(false)}>
              Cancel
            </Button>
            <Button
              onPress={handleSuspendVehicle}
              loading={suspending}
              disabled={suspending}
              textColor={theme.colors.error}
            >
              Suspend
            </Button>
          </Dialog.Actions>
        </Dialog>

        {/* Logout Dialog */}
        <Dialog
          visible={logoutDialogVisible}
          onDismiss={() => setLogoutDialogVisible(false)}
        >
          <Dialog.Title>Log Out</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Are you sure you want to log out of Drive Lens?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLogoutDialogVisible(false)}>
              Cancel
            </Button>
            <Button onPress={handleLogout} textColor={theme.colors.error}>
              Log Out
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar
        visible={snackbar.visible}
        onDismiss={() => setSnackbar({ visible: false, message: "" })}
        duration={2000}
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
  headerTitle: {
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 16,
  },
  /* Profile Card */
  profileCard: {
    borderRadius: 16,
    padding: 16,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  carAvatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontWeight: "700",
  },
  plateChip: {
    alignSelf: "flex-start",
    marginTop: 4,
    borderRadius: 14,
  },
  plateChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  editButton: {
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  editButtonLabel: {
    fontSize: 13,
  },
  /* Section cards */
  sectionCard: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  vehicleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  vehicleInfo: {
    flex: 1,
    gap: 2,
  },
  vehicleActions: {
    gap: 8,
    alignItems: "flex-end",
  },
  changeButton: {
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  changeButtonLabel: {
    fontSize: 13,
  },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  /* Settings sections */
  section: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  sectionTitle: {
    fontWeight: "600",
  },
  radiusSetting: {
    paddingVertical: 8,
    gap: 10,
  },
  radiusRow: {
    flexDirection: "row",
    gap: 8,
  },
  logoutButton: {
    borderRadius: 12,
    marginTop: 8,
  },
  logoutContent: {
    paddingVertical: 4,
  },
});