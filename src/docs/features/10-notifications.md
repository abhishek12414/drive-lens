# 10 — Notifications

> **Route:** Not a screen — system-level feature that affects Home, Profile, Broadcast, and background behaviour
> **Priority:** P1 — Core real-time communication mechanism
> **Source Files:** `src/lib/notifications.ts`, `src/app/_layout.tsx` (AuthGate), `src/context/SettingsContext.tsx`

---

## 1. Purpose

Notifications keep drivers informed about nearby alerts in real-time, even when the app is backgrounded or the screen is off. They are the delivery mechanism that makes Drive Lens's proximity-based network feel alive — without notifications, drivers would only see alerts when they actively open the app. This feature covers push notifications (via Expo Push Service), local notifications, in-app foreground banners, notification channels, permission flows, and tap-to-navigate behaviour.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| NT-1 | As a driver, I want to be alerted when another driver broadcasts a road hazard near me | Push notification received within seconds of broadcast, even when app is backgrounded |
| NT-2 | As a driver, I want to see alert notifications when the app is in the foreground | Notification appears as an in-app banner (not a system notification) via notification handler |
| NT-3 | As a new user, I want a welcome notification after signing up | Local notification: "Welcome to Drive Lens!" fires after first signup |
| NT-4 | As a driver, I want to tap a notification and go directly to the relevant screen | Tapping "Nearby Alert" opens Home tab; tapping "Welcome" opens Broadcast tab |
| NT-5 | As a driver, I want to control whether I receive notifications | Profile → Preferences → Notifications toggle enables/disables notification registration |
| NT-6 | As a driver, I want notifications to respect my device's Do Not Disturb settings | Standard system behaviour — expo-notifications inherits DND rules |
| NT-7 | As an iOS user, I want a clear explanation before the system permission dialog | Custom pre-ask screen during onboarding explains why notifications are needed |

---

## 3. Notification Types

### 3.1 Nearby Alert (Push Notification)

Triggered when another driver broadcasts an alert within the user's configured radius.

| Property | Value |
|----------|-------|
| **Trigger** | Server-side: Cloud Function or Expo Push API sends to all users within radius |
| **Title** | `"[Alert Type] Alert Nearby"` — e.g., `"Traffic Alert Nearby"`, `"Road Hazard Alert Nearby"` |
| **Body** | First 100 characters of the alert message, truncated with `"..."` if longer |
| **Data payload** | `{ alertId: string, type: "traffic" \| "road_hazard" \| "police" \| "accident" \| "general" }` |
| **Sound** | Default system notification sound |
| **Channel (Android)** | `"alerts"` — "Driver Alerts", HIGH importance |
| **Badge (iOS)** | Not incremented (`shouldSetBadge: false`) |
| **Priority** | HIGH (Android) / default (iOS) |
| **Collapse key** | None — each alert is a distinct notification |
| **TTL** | 3600 seconds (1 hour) — alerts become stale quickly |

**Title mapping by alert type:**

| Alert Type | Notification Title |
|------------|-------------------|
| `traffic` | `"Traffic Alert Nearby"` |
| `road_hazard` | `"Road Hazard Alert Nearby"` |
| `police` | `"Police Checkpoint Nearby"` |
| `accident` | `"Accident Alert Nearby"` |
| `general` | `"Alert Nearby"` |

### 3.2 Welcome Notification (Local Notification)

Fired once after a new user completes signup.

| Property | Value |
|----------|-------|
| **Trigger** | Local: `Notifications.scheduleNotificationAsync` with `trigger: null` (immediate) |
| **Title** | `"Welcome to Drive Lens!"` |
| **Body** | `"Start by broadcasting your first alert to nearby drivers."` |
| **Data payload** | `{ type: "welcome" }` |
| **Sound** | Default |
| **When** | After `createUserWithEmailAndPassword` succeeds and user doc is created |
| **Frequency** | Once per account creation. Not re-triggered on subsequent logins |

### 3.3 Weekly Summary (Future — v2.0)

| Property | Value |
|----------|-------|
| **Trigger** | Server-side: scheduled Cloud Function, runs every Monday at 8:00 AM EAT |
| **Title** | `"Your Week on Drive Lens"` |
| **Body** | `"X alerts in your area this week"` (X = count of alerts within user's radius in past 7 days) |
| **Data payload** | `{ type: "weekly_summary", alertCount: number }` |
| **Opt-out** | Separate toggle in Preferences (future) |

---

## 4. Technical Architecture

### 4.1 Current Implementation (`src/lib/notifications.ts`)

```
┌─────────────────────────────────────┐
│          Notification Setup          │
│                                     │
│  setNotificationHandler({           │
│    shouldShowAlert: true,    ←── foreground: show as in-app banner
│    shouldPlaySound: true,    ←── play notification sound
│    shouldSetBadge: false,    ←── don't increment badge count
│    shouldShowBanner: true,   ←── iOS 15+ banner style
│    shouldShowList: true,     ←── show in notification centre
│  })                                 │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  registerForPushNotifications()     │
│                                     │
│  1. Guard: Device.isDevice          │
│  2. Check existing permissions      │
│  3. Request if not granted          │
│  4. If denied → return null         │
│  5. Android: create channel         │
│  6. Get Expo push token             │
│  7. Store token in Firestore        │
│  8. Return token                    │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  addNotificationListeners()         │
│                                     │
│  • onNotificationReceived           │
│    → App is foregrounded            │
│    → Handler receives notification  │
│                                     │
│  • onNotificationResponseReceived   │
│    → User tapped a notification     │
│    → Navigate based on data payload │
│                                     │
│  Returns cleanup function           │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  sendLocalNotification()            │
│                                     │
│  • Schedules immediate local notif  │
│  • Used for Welcome notification    │
│  • trigger: null = fire now         │
└─────────────────────────────────────┘
```

### 4.2 Registration Flow (in AuthGate — `_layout.tsx`)

```
AuthGate mounts
  → useEffect([user, notificationsEnabled])
  → Guard: if (!user || !notificationsEnabled) return
  → registerForPushNotifications(user.uid)
      → Requests permission (if not already granted)
      → Creates Android channel "alerts"
      → Gets Expo push token
      → Stores token in Firestore: users/{uid}.pushToken
  → addNotificationListeners()
      → Sets up onReceived and onInteraction callbacks
  → Returns cleanup function
      → Removes both listeners on unmount or dependency change
```

### 4.3 Android Notification Channel

| Property | Value |
|----------|-------|
| Channel ID | `"alerts"` |
| Channel name | `"Driver Alerts"` |
| Importance | `HIGH` (`AndroidImportance.HIGH`) |
| Vibration pattern | `[0, 250, 250, 250]` (pulse pattern) |
| Light colour | `#208AEF` (Drive Lens primary blue) |
| Sound | `"default"` (system default notification sound) |
| Description | Implicit — "Driver Alerts" name is self-descriptive |

### 4.4 Push Token Storage

| Firestore Field | Path | Type | Value |
|-----------------|------|------|-------|
| `pushToken` | `users/{uid}.pushToken` | `string` | Expo push token (e.g., `"ExponentPushToken[xxxx]"`) |

Token is written via `updateDoc`. If the user doc doesn't exist yet (race condition during signup), the write silently fails and is retried on next app launch.

---

## 5. Notification Tap Behaviour

### Navigation on Tap

When a user taps a notification (app was backgrounded or killed), the `onNotificationResponseReceived` listener fires:

```typescript
// In addNotificationListeners (future implementation):
const onInteraction = (response: NotificationResponse) => {
  const data = response.notification.request.content.data;

  switch (data.type) {
    case "traffic":
    case "road_hazard":
    case "police":
    case "accident":
    case "general":
      // Navigate to Home tab
      router.navigate("/(main)");
      // Future: scroll to specific alert by data.alertId
      break;

    case "welcome":
      // Navigate to Broadcast tab
      router.navigate("/(main)/broadcast");
      break;

    case "weekly_summary":
      // Navigate to Home tab
      router.navigate("/(main)");
      break;

    default:
      // Fallback: open Home tab
      router.navigate("/(main)");
  }
};
```

### Behaviour by App State

| App State | Notification Received | User Taps Notification |
|-----------|----------------------|----------------------|
| **Foreground** | In-app banner (notification handler `shouldShowAlert: true`). No navigation | N/A — banner is inline |
| **Background** | System notification tray | App brought to foreground → `onInteraction` fires → navigate to relevant screen |
| **Killed/Closed** | System notification tray | App launches → AuthGate initialises → `onInteraction` fires → navigate after auth check |
| **Do Not Disturb** | Notification silently queued (no sound/vibration) | User sees in notification tray when DND ends |

---

## 6. User Control — Notifications Toggle

### Location in UI

Profile screen → Preferences section → Notifications toggle (Paper `Switch`)

### Toggle Behaviour

```
User toggles Notifications OFF:
  → updateNotifications(false)
  → SettingsContext persists to AsyncStorage
  → AuthGate useEffect re-evaluates (notificationsEnabled changed)
  → Cleanup function runs: removes notification listeners
  → Push token STAYS in Firestore (intentionally not deleted)
  → User stops receiving notification callbacks in-app
  → IMPORTANT: Push notifications from server will still arrive
    at OS level unless server-side logic also checks the setting

User toggles Notifications ON:
  → updateNotifications(true)
  → SettingsContext persists to AsyncStorage
  → AuthGate useEffect re-evaluates
  → registerForPushNotifications re-runs
  → Existing token in Firestore is reused (no re-registration needed
    unless token changed)
  → addNotificationListeners re-attaches

Why push token is NOT deleted on toggle off:
  → Avoids the need to re-request permission when toggling back on
  → Server-side push logic should check user's notificationsEnabled
    preference before sending (future Cloud Function)
  → Token deletion would require re-consent flow on iOS
```

---

## 7. Permission Request Flow

### Android

- Notifications are granted by default on Android 12 and below
- Android 13+ requires explicit permission via `Notifications.requestPermissionsAsync()`
- Handled automatically in `registerForPushNotifications()`
- If denied: function returns `null` → no push token stored → user doesn't receive pushes

### iOS

#### Custom Pre-Ask Screen (during onboarding — see `01-welcome-onboarding.md`)

```
┌─────────────────────────────┐
│                             │
│        🔔                   │
│                             │
│   "Stay Updated"            │  ← titleLarge, onSurface
│                             │
│   Get notified when         │  ← bodyMedium, onSurfaceVariant
│   drivers near you          │
│   broadcast safety alerts.  │
│                             │
│   ┌─────────────────────┐   │
│   │  Allow Notifications│   │  ← Button mode="contained"
│   └─────────────────────┘   │
│                             │
│     Maybe later             │  ← Text link, onSurfaceVariant
│                             │
└─────────────────────────────┘
```

**Flow:**
1. Custom screen explains the value of notifications
2. User taps "Allow Notifications" → triggers `Notifications.requestPermissionsAsync()`
3. iOS native dialog appears: "Drive Lens would like to send you notifications"
4. User taps "Allow" → permission granted → proceed
5. User taps "Don't Allow" → permission denied → proceed (can enable later in iOS Settings)
6. User taps "Maybe later" on custom screen → skip native dialog entirely → no push token

#### Why a pre-ask screen?
iOS only allows ONE chance for the native permission dialog. If the user denies, they must go to Settings > Drive Lens > Notifications to re-enable. The custom pre-ask screen lets users who aren't ready skip without consuming the native dialog opportunity.

---

## 8. Foreground Notification Handling

When the app is in the foreground and a notification arrives:

```
Notification received while app is foregrounded
  → setNotificationHandler fires
  → shouldShowAlert: true → notification appears as system banner
  → shouldPlaySound: true → sound plays
  → shouldShowBanner: true → iOS 15+ banner style
  → shouldShowList: true → appears in notification centre

  → onNotificationReceived listener also fires
  → Future: show a custom in-app banner component:

  ┌─────────────────────────────────────┐
  │ 🔴 Road Hazard Alert Nearby        │  ← Custom in-app banner
  │ Pothole on Mombasa Road near...     │    slides down from top
  │                              [View] │    auto-dismiss after 5s
  └─────────────────────────────────────┘
```

### In-App Banner (future enhancement)

| Property | Value |
|----------|-------|
| Component | Custom `NotificationBanner` component |
| Position | Top of screen, overlays content |
| Animation | Slide down from top (300ms, spring easing) |
| Auto-dismiss | 5 seconds |
| Swipe to dismiss | Swipe up to dismiss immediately |
| Tap action | Navigate to Home tab (same as notification tap) |
| Colour coding | Left border colour matches alert type (amber for traffic, red for hazard, etc.) |

---

## 9. Push Notification Delivery (Server-Side)

### Architecture (future — requires Cloud Functions)

```
Driver A broadcasts an alert
  → Alert doc written to Firestore: alerts/{alertId}
  → Cloud Function triggers on alerts/{alertId} create
  → Function reads alert location and radius
  → Function queries users within radius:
      → Get all users with pushToken set
      → Calculate distance from alert location to each user's last known location
      → Filter to users within the alert's radius
      → Filter to users with notificationsEnabled: true (future field in Firestore)
  → Send push via Expo Push API:
      POST https://exp.host/--/api/v2/push/send
      {
        to: [pushToken1, pushToken2, ...],
        title: "[Type] Alert Nearby",
        body: message.substring(0, 100),
        data: { alertId, type },
        sound: "default",
        channelId: "alerts",
        ttl: 3600,
        priority: "high"
      }
```

### Expo Push Token Format

```
ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]
```

Stored in `users/{uid}.pushToken`. Tokens can change (see Token Refresh section).

---

## 10. Edge Cases

| Scenario | Behaviour |
|----------|-----------|
| **Token refresh** | Expo push tokens can change. On each app launch, `registerForPushNotifications` runs and overwrites the token in Firestore. If the token changes, the old one automatically becomes invalid at Expo's servers |
| **Permission denied on iOS** | `registerForPushNotifications` returns `null`. No token stored. User can only enable via iOS Settings > Drive Lens > Notifications |
| **Permission denied on Android 13+** | Same as iOS — returns `null`. User must go to Android Settings to re-enable |
| **Simulator/Emulator** | `Device.isDevice` check returns `false` → function exits early with console log. No crash |
| **User logged out** | AuthGate cleanup runs → listeners removed. Push token stays in Firestore (stale). Server should not send to logged-out users (verify auth status server-side) |
| **Notification received while app is killed** | OS delivers notification to system tray. When user taps and app launches, `onNotificationResponseReceived` fires after AuthGate initialises |
| **Multiple devices** | Each device registers its own push token. Firestore `users/{uid}.pushToken` stores only the LATEST token — older devices stop receiving. Future: store array of tokens |
| **Network failure during token registration** | `updateDoc` in `registerForPushNotifications` catches error silently. Token not stored. Retried on next app launch |
| **Stale token (user uninstalled and reinstalled)** | New token generated on reinstall. Old token returns error from Expo Push API. Cloud Function should handle `DeviceNotRegistered` errors by removing stale tokens |
| **Notification while in Do Not Disturb** | Notification queued silently. Appears in tray when DND is deactivated. Sound/vibration suppressed |
| **Very long alert message** | Body truncated to first 100 characters + "..." — handled in Cloud Function before sending |
| **Rapid successive alerts** | Each alert generates a separate notification. No grouping/stacking in v1.0. Future: Android notification grouping |
| **User turns off notifications in OS settings** | App-side toggle still shows "on". Permission check on next launch reveals denial. Future: sync toggle state with actual OS permission |
| **App update changes channel settings** | `setNotificationChannelAsync` updates the channel if it already exists. User's manual overrides in Android settings are preserved |

---

## 11. Accessibility

| Element | Consideration |
|---------|---------------|
| Notification banner (system) | Screen readers announce notification title and body automatically |
| In-app banner (future) | Must be announced as an alert: `accessibilityRole="alert"`, `accessibilityLiveRegion="assertive"` |
| Notification toggle (Profile) | Paper Switch handles accessibility. Label: "Notifications", Description: "Receive alerts from nearby drivers" |
| Sound | Notifications play sound — important for drivers who can't look at their phone. Volume follows system notification volume |
| Vibration | Pattern `[0, 250, 250, 250]` provides tactile feedback — crucial for drivers |
| Pre-ask screen (iOS) | All text readable by VoiceOver. Buttons focusable and labelled |

---

## 12. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| System notification (banner) | Platform-native slide down | ~300ms | Platform default |
| In-app banner enter (future) | Slide down from top + fade in | 300ms | `spring(damping: 15)` |
| In-app banner exit (future) | Slide up + fade out | 200ms | `easeIn` |
| Notification toggle (Switch) | Spring animation (Paper default) | ~250ms | Spring |

---

## 13. Design Tokens (for in-app notification elements)

| Token | Light Theme | Dark Theme |
|-------|-------------|------------|
| In-app banner background | `#FFFFFF` with elevation 3 | `#1E1E1E` with elevation 3 |
| In-app banner text (title) | `#000000` (onSurface) | `#FFFFFF` (onSurface) |
| In-app banner text (body) | `#60646C` (onSurfaceVariant) | `#B0B4BA` (onSurfaceVariant) |
| Alert type accent (left border) | Matches alert type colour (see `00-product-overview.md` §5) | Same colours |
| "View" button text | `#208AEF` (primary) | `#208AEF` |
| Android notification LED | `#208AEF` (lightColor in channel config) | — |
| Toggle active track | `#208AEF` (primary) | `#208AEF` |
| Toggle inactive track | `#E0E1E6` (outline) | `#2E3135` (outline) |

### Alert Type Colours (for notification accent)

| Type | Colour | Hex |
|------|--------|-----|
| Traffic | Amber | `#F59E0B` |
| Road Hazard | Red | `#EF4444` |
| Police / Checkpoint | Blue | `#3B82F6` |
| Accident | Deep Red | `#DC2626` |
| General Info | Gray | `#6B7280` |

---

## 14. Testing Guide

### Manual Testing

| Test Case | Steps | Expected Result |
|-----------|-------|-----------------|
| Foreground notification | Open app → send test push via Expo push tool | Banner appears at top of screen, sound plays |
| Background notification | Background app → send test push | System notification appears in tray |
| Notification tap (background) | Tap notification from tray | App opens → navigates to Home tab |
| Notification tap (killed) | Kill app → tap notification | App launches → auth check → navigates to Home tab |
| Toggle off | Profile → toggle notifications off | Listeners removed. Next push still arrives at OS level (server-side filtering is separate) |
| Toggle on | Profile → toggle notifications on | `registerForPushNotifications` runs, listeners re-attached |
| Permission denied | Deny in OS settings → open app | `registerForPushNotifications` returns null. No crash |
| Welcome notification | Create new account | Local notification fires: "Welcome to Drive Lens!" |

### Expo Push Testing Tool

```bash
# Send a test push notification
curl -H "Content-Type: application/json" \
  -d '{
    "to": "ExponentPushToken[xxxx]",
    "title": "Traffic Alert Nearby",
    "body": "Heavy traffic reported on Thika Road near Garden City Mall",
    "data": { "alertId": "test123", "type": "traffic" },
    "sound": "default",
    "channelId": "alerts"
  }' \
  https://exp.host/--/api/v2/push/send
```

### AsyncStorage Key for Settings

```typescript
// Reset notification preference:
AsyncStorage.removeItem("@drive_lens_settings");
```

---

## 15. Implementation Notes

| Aspect | Detail |
|--------|--------|
| **Implemented** | Notification handler, registration, channel setup, listeners, local notification utility — all in `src/lib/notifications.ts` |
| **Implemented** | AuthGate integration — registers on login when `notificationsEnabled` is true (`src/app/_layout.tsx`) |
| **Implemented** | Notifications toggle — Profile screen → Preferences → Switch (`src/app/(main)/profile.tsx`) |
| **Not yet implemented** | Notification tap navigation (onInteraction callback is empty) |
| **Not yet implemented** | Welcome notification on signup |
| **Not yet implemented** | In-app custom banner for foreground notifications |
| **Not yet implemented** | Server-side push delivery (Cloud Function) |
| **Not yet implemented** | Multiple device token support |
| **Not yet implemented** | Weekly summary notifications |
| **Not yet implemented** | iOS pre-ask screen (planned for onboarding flow) |
| **Dependency** | `expo-notifications` (installed), `expo-device` (installed), `expo-constants` (installed) |
| **Project ID** | `Constants.expoConfig?.extra?.eas?.projectId` — must be set in `app.json` / `app.config.js` for Expo Push to work |
