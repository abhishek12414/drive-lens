// ────────────────────────────────────────────────────────────────────────────
// expo-notifications native module was REMOVED from Expo Go in SDK 53.
// A top-level `import * as Notifications from "expo-notifications"` crashes
// the app at load time in Expo Go because the native module doesn't exist.
//
// Strategy:
//   • Use `import type` for TypeScript types — erased at compile time,
//     never triggers the native module.
//   • Lazy-load the actual module via require() inside a helper that is
//     ONLY called when we know we're in a dev / production build.
// ────────────────────────────────────────────────────────────────────────────

import type {
  Notification,
  NotificationResponse,
} from "expo-notifications";
import * as Device from "expo-device";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";
import { updatePushToken } from "@/api/users";

/**
 * true when running inside Expo Go (store client).
 * The entire expo-notifications native module is absent in Expo Go since SDK 53.
 */
const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/**
 * Lazy-load expo-notifications. The require() only executes when this
 * function is called, so the native module is never touched in Expo Go.
 */
function getNotifications(): typeof import("expo-notifications") {
  return require("expo-notifications");
}

// Configure how notifications appear when the app is in the foreground.
// Only runs in dev / production builds where the native module exists.
if (!isExpoGo) {
  getNotifications().setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Register for push notifications and return the Expo push token.
 * Stores the token in the user's Firestore doc for server-side sending.
 *
 * No-op in Expo Go — the native module doesn't exist there.
 */
export async function registerForPushNotifications(
  userId?: string
): Promise<string | null> {
  if (isExpoGo) {
    console.log("Push notifications are not available in Expo Go");
    return null;
  }

  if (!Device.isDevice) {
    console.log("Push notifications require a physical device");
    return null;
  }

  const Notifications = getNotifications();

  // Check existing permissions
  const { status: existingStatus } =
    await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Request if not already granted
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Push notification permission denied");
    return null;
  }

  // Android: create a notification channel
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("alerts", {
      name: "Driver Alerts",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#208AEF",
      sound: "default",
    });
  }

  // Get the Expo push token
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const tokenData = await Notifications.getExpoPushTokenAsync({
    projectId,
  });
  const token = tokenData.data;

  // Store token in Firestore for this user
  if (userId) {
    try {
      await updatePushToken(userId, token);
    } catch {
      // User doc may not exist yet — ignore
    }
  }

  return token;
}

/**
 * Schedule a local notification (used for instant feedback).
 * No-op in Expo Go.
 */
export async function sendLocalNotification(
  title: string,
  body: string,
  data?: Record<string, unknown>
) {
  if (isExpoGo) return;

  await getNotifications().scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: "default",
    },
    trigger: null, // Fire immediately
  });
}

/**
 * Add listeners for notification received and interaction events.
 * Returns a cleanup function.
 *
 * No-op in Expo Go — returns an empty cleanup.
 */
export function addNotificationListeners(
  onReceived?: (notification: Notification) => void,
  onInteraction?: (response: NotificationResponse) => void
): () => void {
  if (isExpoGo) {
    return () => {};
  }

  const Notifications = getNotifications();

  const receivedSub = Notifications.addNotificationReceivedListener(
    (notification) => {
      onReceived?.(notification);
    }
  );

  const responseSub =
    Notifications.addNotificationResponseReceivedListener((response) => {
      onInteraction?.(response);
    });

  return () => {
    receivedSub.remove();
    responseSub.remove();
  };
}