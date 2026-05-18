import React, { useEffect, useState } from "react";
import { StyleSheet, View, ScrollView, StatusBar } from "react-native";
import {
  Appbar,
  Avatar,
  Text,
  TextInput,
  Button,
  List,
  Switch,
  Divider,
  RadioButton,
  Chip,
  Dialog,
  Portal,
  Snackbar,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import * as WebBrowser from "expo-web-browser";
import { db } from "@/lib/firebaseSetup";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { appName } from "@/constants";
import { formatDate } from "@/helpers/date";

const RADIUS_OPTIONS = [5, 10, 15, 20];
const TERMS_URL = "https://drivelens.app/terms";
const PRIVACY_URL = "https://drivelens.app/privacy";

export default function ProfileScreen() {
  const theme = useTheme<MD3Theme>();
  const { user, logout } = useAuth();
  const {
    themeMode,
    updateThemeMode,
    notificationsEnabled,
    updateNotifications,
    broadcastRadius,
    updateBroadcastRadius,
  } = useSettings();

  const [displayName, setDisplayName] = useState("");
  const [nickName, setNickName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "" });

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, "users", user.uid)).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setDisplayName(data.displayName || "");
        setNickName(data.nickName || "");
        setAge(data.age ? String(data.age) : "");
        setGender(data.gender || "");
      }
    });
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    try {
      setSaving(true);
      await updateDoc(doc(db, "users", user.uid), {
        displayName: displayName.trim(),
      });
      setEditing(false);
      setSnackbar({ visible: true, message: "Profile updated" });
    } catch {
      setSnackbar({ visible: true, message: "Failed to save" });
    } finally {
      setSaving(false);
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

  const initials = (displayName || nickName || user?.email || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const genderLabel =
    gender === "male"
      ? "Male"
      : gender === "female"
        ? "Female"
        : gender === "other"
          ? "Other"
          : "";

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
        <Appbar.Content title="Profile" titleStyle={styles.headerTitle} />
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: theme.colors.primary + "10" },
          ]}
        >
          <Avatar.Text
            size={80}
            label={initials}
            style={{ backgroundColor: theme.colors.primary }}
          />
          <Text
            variant="titleLarge"
            style={[styles.profileName, { color: theme.colors.onSurface }]}
          >
            {displayName || nickName || "Driver"}
          </Text>
          <Text
            variant="bodyMedium"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            {user?.email}
          </Text>

          {/* Info chips row */}
          <View style={styles.infoRow}>
            {nickName !== "" && (
              <Chip
                icon="account-outline"
                compact
                style={styles.infoChip}
              >
                {nickName}
              </Chip>
            )}
            {age !== "" && (
              <Chip icon="calendar-account-outline" compact style={styles.infoChip}>
                {age} yrs
              </Chip>
            )}
            {genderLabel !== "" && (
              <Chip icon="gender-male-female" compact style={styles.infoChip}>
                {genderLabel}
              </Chip>
            )}
          </View>

          <Text
            variant="bodySmall"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            Member since {formatDate(user?.metadata?.creationTime)}
          </Text>
        </View>

        {/* Edit Profile */}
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
            Edit Profile
          </Text>
          <TextInput
            label="Display Name"
            value={displayName}
            onChangeText={setDisplayName}
            mode="outlined"
            disabled={!editing}
            outlineStyle={styles.inputOutline}
          />
          {editing ? (
            <View style={styles.editActions}>
              <Button
                mode="outlined"
                onPress={() => setEditing(false)}
                style={styles.editButton}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleSaveProfile}
                loading={saving}
                style={styles.editButton}
              >
                Save
              </Button>
            </View>
          ) : (
            <Button
              mode="outlined"
              onPress={() => setEditing(true)}
              icon="pencil"
            >
              Edit
            </Button>
          )}
        </View>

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

      {/* Logout Confirmation Dialog */}
      <Portal>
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 16,
  },
  profileCard: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 6,
  },
  profileName: {
    fontWeight: "700",
    marginTop: 8,
  },
  infoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  infoChip: {
    borderRadius: 20,
  },
  section: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  sectionTitle: {
    fontWeight: "600",
    marginBottom: 4,
  },
  inputOutline: {
    borderRadius: 12,
  },
  editActions: {
    flexDirection: "row",
    gap: 12,
  },
  editButton: {
    flex: 1,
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