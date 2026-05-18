import React, { useState } from "react";
import {
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import {
  Appbar,
  Text,
  TextInput,
  SegmentedButtons,
  Button,
  Chip,
  Dialog,
  Portal,
  Snackbar,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

import { db } from "@/lib/firebaseSetup";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "@/context/LocationContext";
import { AlertType, ALERT_TYPE_CONFIG } from "@/constants/alertTypes";

const RADIUS_OPTIONS = [5, 10, 15, 20];

export default function BroadcastScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const { location } = useLocation();

  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState<AlertType>(AlertType.GENERAL);
  const [radius, setRadius] = useState(10);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "" });

  const canSend = message.trim().length > 0 && location;

  const handleSend = async () => {
    setConfirmVisible(false);
    if (!canSend || !user) return;

    try {
      setSending(true);
      await addDoc(collection(db, "alerts"), {
        userId: user.uid,
        userDisplayName: user.displayName || user.email?.split("@")[0] || "Driver",
        message: message.trim(),
        type: alertType,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        radius,
        createdAt: serverTimestamp(),
      });

      setMessage("");
      setAlertType(AlertType.GENERAL);
      setRadius(10);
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
    })
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        elevated={false}
      >
        <Appbar.Content title="Broadcast Alert" titleStyle={styles.headerTitle} />
      </Appbar.Header>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Alert Type Selection */}
          <View style={styles.section}>
            <Text
              variant="titleSmall"
              style={{ color: theme.colors.onSurface }}
            >
              Alert Type
            </Text>
            <SegmentedButtons
              value={alertType}
              onValueChange={(value) => setAlertType(value as AlertType)}
              buttons={alertTypeButtons.slice(0, 3)}
              style={styles.segmented}
            />
            <View style={styles.chipRow}>
              {alertTypeButtons.slice(3).map((btn) => (
                <Chip
                  key={btn.value}
                  icon={btn.icon}
                  selected={alertType === btn.value}
                  onPress={() => setAlertType(btn.value as AlertType)}
                  style={styles.chip}
                >
                  {btn.label}
                </Chip>
              ))}
            </View>
          </View>

          {/* Message Input */}
          <View style={styles.section}>
            <Text
              variant="titleSmall"
              style={{ color: theme.colors.onSurface }}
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
              style={[styles.charCount, { color: theme.colors.onSurfaceVariant }]}
            >
              {message.length}/280
            </Text>
          </View>

          {/* Radius Selection */}
          <View style={styles.section}>
            <Text
              variant="titleSmall"
              style={{ color: theme.colors.onSurface }}
            >
              Broadcast Radius
            </Text>
            <View style={styles.radiusRow}>
              {RADIUS_OPTIONS.map((r) => (
                <Chip
                  key={r}
                  selected={radius === r}
                  onPress={() => setRadius(r)}
                  style={styles.radiusChip}
                >
                  {r}km
                </Chip>
              ))}
            </View>
          </View>

          {/* Location Status */}
          {!location && (
            <View style={styles.warning}>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.error }}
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
            style={styles.sendButton}
            contentStyle={styles.sendButtonContent}
            labelStyle={styles.sendButtonLabel}
          >
            Send Broadcast
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>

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
              <Text style={{ fontWeight: "700" }}>
                {ALERT_TYPE_CONFIG[alertType].label}
              </Text>{" "}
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
    </SafeAreaView>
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
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 24,
  },
  section: {
    gap: 10,
  },
  segmented: {
    marginTop: 4,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  chip: {
    borderRadius: 20,
  },
  textInput: {
    minHeight: 100,
  },
  inputOutline: {
    borderRadius: 12,
  },
  charCount: {
    textAlign: "right",
  },
  radiusRow: {
    flexDirection: "row",
    gap: 8,
  },
  radiusChip: {
    borderRadius: 20,
  },
  warning: {
    paddingHorizontal: 4,
  },
  sendButton: {
    borderRadius: 12,
    marginTop: 8,
  },
  sendButtonContent: {
    paddingVertical: 8,
  },
  sendButtonLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
});