import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebaseSetup";

// Configure how notifications appear when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Register for push notifications and return the Expo push token.
 * Stores the token in the user's Firestore doc for server-side sending.
 */
export async function registerForPushNotifications(
  userId?: string
): Promise<string | null> {
  if (!Device.isDevice) {
    console.log("Push notifications require a physical device");
    return null;
  }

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
      await updateDoc(doc(db, "users", userId), {
        pushToken: token,
      });
    } catch {
      // User doc may not exist yet — ignore
    }
  }

  return token;
}

/**
 * Schedule a local notification (used for instant feedback).
 */
export async function sendLocalNotification(
  title: string,
  body: string,
  data?: Record<string, unknown>
) {
  await Notifications.scheduleNotificationAsync({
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
 */
export function addNotificationListeners(
  onReceived?: (notification: Notifications.Notification) => void,
  onInteraction?: (response: Notifications.NotificationResponse) => void
): () => void {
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