import React, { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from "react-native";
import {
  Appbar,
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

import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useFocusEffect } from "expo-router/react-navigation";

import { createAlert } from "@/api/alerts";
import { getUserProfile } from "@/api/users";
import VehiclePlateGate from "@/components/VehiclePlateGate";
import { ALERT_TYPE_CONFIG, AlertType } from "@/constants/alertTypes";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "@/context/LocationContext";
import { useSettings } from "@/context/SettingsContext";

const RADIUS_OPTIONS = [5, 10, 15, 20];

export default function BroadcastScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const { location } = useLocation();
  const { broadcastRadius } = useSettings();
  const [vehiclePlate, setVehiclePlate] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getUserProfile(user.uid)
        .then((profile) => {
          setVehiclePlate(profile?.vehiclePlate || "");
        })
        .catch(() => {});
    }, [user]),
  );

  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState<AlertType>(AlertType.GENERAL);
  const [radius, setRadius] = useState(broadcastRadius);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "" });

  const canSend = message.trim().length > 0 && location;
  const charWarning = message.length >= 260;
  const selectedConfig = ALERT_TYPE_CONFIG[alertType];

  const handleSend = async () => {
    setConfirmVisible(false);
    if (!canSend || !user) return;

    try {
      setSending(true);
      await createAlert({
        userId: user.uid,
        userDisplayName:
          user.displayName || user.email?.split("@")[0] || "Driver",
        vehiclePlate: vehiclePlate || "",
        message: message.trim(),
        type: alertType,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        radius,
      });

      setMessage("");
      setAlertType(AlertType.GENERAL);
      setRadius(broadcastRadius);
      setSnackbar({ visible: true, message: "Alert broadcast sent!" });
    } catch {
      setSnackbar({
        visible: true,
        message: "Failed to send. Please try again.",
      });
    } finally {
      setSending(false);
    }
  };

  const alertTypeButtons = Object.entries(ALERT_TYPE_CONFIG).map(
    ([key, config]) => ({
      value: key,
      label: config.label,
      icon: config.icon,
    }),
  );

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
        <Appbar.Content
          title="Broadcast Alert"
          titleStyle={styles.headerTitle}
        />
      </Appbar.Header>

      {vehiclePlate === "" ? (
        <VehiclePlateGate message="Add your vehicle registration number in your profile to broadcast alerts." />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Alert Type Selection */}
            <Surface
              style={[
                styles.sectionCard,
                { backgroundColor: theme.colors.surfaceVariant + "30" },
              ]}
              elevation={0}
            >
              <Text
                variant="titleSmall"
                style={[styles.sectionLabel, { color: theme.colors.onSurface }]}
              >
                Alert Type
              </Text>
              <View style={styles.chipRow}>
                {alertTypeButtons.map((btn) => {
                  const isSelected = alertType === btn.value;
                  const cfg = ALERT_TYPE_CONFIG[btn.value as AlertType];
                  return (
                    <Chip
                      key={btn.value}
                      icon={btn.icon}
                      mode="outlined"
                      selected={isSelected}
                      showSelectedCheck={false}
                      selectedColor={isSelected ? cfg.color : theme.colors.onSurfaceVariant}
                      onPress={() => setAlertType(btn.value as AlertType)}
                      style={[
                        styles.alertChip,
                        {
                          borderColor: isSelected ? cfg.color : theme.colors.outline,
                          backgroundColor: isSelected ? cfg.color + "15" : "transparent",
                        },
                      ]}
                      textStyle={[
                        styles.alertChipText,
                        {
                          color: isSelected
                            ? cfg.color
                            : theme.colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {btn.label}
                    </Chip>
                  );
                })}
              </View>
            </Surface>

            {/* Message Input */}
            <Surface
              style={[
                styles.sectionCard,
                { backgroundColor: theme.colors.surfaceVariant + "30" },
              ]}
              elevation={0}
            >
              <Text
                variant="titleSmall"
                style={[styles.sectionLabel, { color: theme.colors.onSurface }]}
              >
                Message
              </Text>
              <TextInput
                mode="outlined"
                placeholder="Describe the alert for nearby drivers..."
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={4}
                maxLength={280}
                outlineStyle={styles.inputOutline}
                style={styles.textInput}
              />
              <Text
                variant="bodySmall"
                style={[
                  styles.charCount,
                  {
                    color: charWarning
                      ? theme.colors.error
                      : theme.colors.onSurfaceVariant,
                  },
                ]}
              >
                {message.length}/280
              </Text>
            </Surface>

            {/* Radius Selection */}
            <Surface
              style={[
                styles.sectionCard,
                { backgroundColor: theme.colors.surfaceVariant + "30" },
              ]}
              elevation={0}
            >
              <Text
                variant="titleSmall"
                style={[styles.sectionLabel, { color: theme.colors.onSurface }]}
              >
                Broadcast Radius
              </Text>
              <View style={styles.radiusRow}>
                {RADIUS_OPTIONS.map((r) => {
                  const isSelected = radius === r;
                  return (
                    <Chip
                      key={r}
                      mode="outlined"
                      selected={isSelected}
                      showSelectedCheck={false}
                      selectedColor={isSelected ? theme.colors.primary : theme.colors.onSurfaceVariant}
                      onPress={() => setRadius(r)}
                      icon="map-marker-radius"
                      style={[
                        styles.radiusChip,
                        {
                          borderColor: isSelected ? theme.colors.primary : theme.colors.outline,
                          backgroundColor: isSelected ? theme.colors.primary + "15" : "transparent",
                        },
                      ]}
                      textStyle={[
                        styles.alertChipText,
                        { color: isSelected ? theme.colors.primary : theme.colors.onSurfaceVariant },
                      ]}
                    >
                      {r}km
                    </Chip>
                  );
                })}
              </View>
            </Surface>

            {/* Location Warning */}
            {!location && (
              <View
                style={[
                  styles.warningBox,
                  { backgroundColor: theme.colors.errorContainer },
                ]}
              >
                <MaterialCommunityIcons
                  name="map-marker-off"
                  size={18}
                  color={theme.colors.error}
                />
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.error, flex: 1 }}
                >
                  Location not available. Enable location to broadcast.
                </Text>
              </View>
            )}

            {/* Send Button */}
            <Button
              mode="contained"
              onPress={() => setConfirmVisible(true)}
              disabled={!canSend || sending}
              loading={sending}
              icon="broadcast"
              style={[styles.sendButton, { elevation: 3 }]}
              contentStyle={styles.sendButtonContent}
              labelStyle={styles.sendButtonLabel}
            >
              Send Broadcast
            </Button>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* Confirmation Dialog */}
      <Portal>
        <Dialog
          visible={confirmVisible}
          onDismiss={() => setConfirmVisible(false)}
        >
          <Dialog.Title>Confirm Broadcast</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              This will send a{" "}
              <Text style={{ fontWeight: "700" }}>{selectedConfig.label}</Text>{" "}
              alert to all drivers within {radius}km of your location.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmVisible(false)}>Cancel</Button>
            <Button onPress={handleSend}>Send</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Success/Error Snackbar */}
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
  flex: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 16,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  sectionLabel: {
    fontWeight: "600",
    marginBottom: 2,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  alertChip: {
    borderRadius: 20,
    borderWidth: 1,
  },
  alertChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  textInput: {
    minHeight: 100,
  },
  inputOutline: {
    borderRadius: 12,
  },
  charCount: {
    textAlign: "right",
    fontWeight: "600",
  },
  radiusRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  radiusChip: {
    borderRadius: 20,
    borderWidth: 1,
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sendButton: {
    borderRadius: 14,
    marginTop: 4,
  },
  sendButtonContent: {
    paddingVertical: 8,
  },
  sendButtonLabel: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
