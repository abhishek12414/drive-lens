# 06 — Broadcast Alert

> **Screen Reference:** Broadcast tab (no direct screenshot — derived from PDF feature document + implemented source)
> **Route:** `(main)/broadcast`
> **Priority:** P0 — Core feature: the primary way drivers share real-time road information

---

## 1. Purpose

The Broadcast Alert screen enables a driver to **create and send a location-anchored alert** to every other authenticated driver within a chosen radius. It is the heart of Drive Lens — the feature that transforms each phone into a node in a proximity-based safety network. Alerts propagate in real time via Firestore and appear on the Home Dashboard feed of every driver whose position falls within the broadcast radius.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| BA-1 | As a driver, I want to select an alert type so recipients know the category | 5 alert types available via SegmentedButtons (first 3) + Chips (last 2); exactly one selected at all times |
| BA-2 | As a driver, I want to type a message describing the situation | Multiline TextInput, max 280 characters, live character counter |
| BA-3 | As a driver, I want to choose how far my alert reaches | 4 radius Chips (5km, 10km, 15km, 20km), default from SettingsContext |
| BA-4 | As a driver, I want a confirmation dialog before sending | Paper Dialog shows alert type + radius; Cancel and Send buttons |
| BA-5 | As a driver, I want visual feedback that my alert was sent | Success Snackbar "Alert broadcast sent!"; form resets to defaults |
| BA-6 | As a driver, I want to know if sending failed | Error Snackbar "Failed to send. Please try again." |
| BA-7 | As a driver, I want the send button disabled if I haven't typed a message or have no GPS | Button disabled when `message.trim() === ""` OR `location === null` |
| BA-8 | As a driver, I want a warning if my location is unavailable | Error-colored text: "Location not available. Enable location to broadcast." |
| BA-9 | As a driver, I want my default broadcast radius pre-selected | Radius initializes from `useSettings().broadcastRadius` (persisted in AsyncStorage) |

---

## 3. UI Layout

```
┌──────────────────────────────────┐
│  (SafeAreaView, edges=["top"])   │
│                                  │
│  ┌────────────────────────────┐  │
│  │ Broadcast Alert            │  │  ← Appbar.Header, title bold 700
│  └────────────────────────────┘  │
│                                  │
│  ┌────────────────────────────┐  │  ← KeyboardAvoidingView + ScrollView
│  │                            │  │
│  │  Alert Type                │  │  ← titleSmall, onSurface
│  │  ┌────┬────┬────┐         │  │
│  │  │Traf│Haz │Poli│         │  │  ← SegmentedButtons (first 3 types)
│  │  └────┴────┴────┘         │  │
│  │  [Accident] [General]     │  │  ← Chip components (last 2 types)
│  │                            │  │
│  │  Message                   │  │  ← titleSmall, onSurface
│  │  ┌──────────────────────┐  │  │
│  │  │ Describe the alert   │  │  │  ← TextInput mode="outlined"
│  │  │ for nearby drivers...│  │  │     multiline, 4 lines
│  │  │                      │  │  │     maxLength 280
│  │  │                      │  │  │     outlineStyle borderRadius 12
│  │  └──────────────────────┘  │  │
│  │                  123/280   │  │  ← bodySmall, right-aligned
│  │                            │  │     onSurfaceVariant
│  │  Broadcast Radius          │  │  ← titleSmall, onSurface
│  │  [5km] [●10km] [15km]     │  │  ← Chip row, default from settings
│  │  [20km]                    │  │
│  │                            │  │
│  │  ⚠ Location not available.│  │  ← bodySmall, error color
│  │  Enable location to       │  │     (only if location === null)
│  │  broadcast.                │  │
│  │                            │  │
│  │  ┌──────────────────────┐  │  │
│  │  │ 📡  Send Broadcast   │  │  │  ← Button mode="contained"
│  │  └──────────────────────┘  │  │     icon="broadcast", full width
│  │                            │  │     disabled if !canSend || sending
│  └────────────────────────────┘  │
│                                  │
└──────────────────────────────────┘
```

---

## 4. Component Specifications

### AppBar

| Property | Value |
|----------|-------|
| Component | `Appbar.Header` |
| Title | `"Broadcast Alert"` |
| Title style | `fontWeight: "700"` |
| Background | `theme.colors.background` |
| Elevated | `false` |

### Alert Type Section

#### Section Label

| Property | Value |
|----------|-------|
| Component | Paper `<Text>` |
| Variant | `titleSmall` |
| Color | `theme.colors.onSurface` |
| Content | `"Alert Type"` |

#### SegmentedButtons (first 3 types)

| Property | Value |
|----------|-------|
| Component | Paper `<SegmentedButtons>` |
| Value | `alertType` state |
| onValueChange | `setAlertType(value as AlertType)` |
| Buttons | First 3 entries from `ALERT_TYPE_CONFIG` |
| Style | `marginTop: 4` |

**SegmentedButton entries:**

| Value | Label | Icon |
|-------|-------|------|
| `traffic` | Traffic | `car-clock` |
| `road_hazard` | Road Hazard | `alert-octagon` |
| `police` | Police | `shield-alert` |

#### Overflow Chips (remaining 2 types)

| Property | Value |
|----------|-------|
| Component | Paper `<Chip>` per type |
| Layout | `flexDirection: "row"`, `gap: 8`, `flexWrap: "wrap"` |
| Selected | `selected={alertType === btn.value}` |
| Border radius | `20` |

**Chip entries:**

| Value | Label | Icon |
|-------|-------|------|
| `accident` | Accident | `car-emergency` |
| `general` | General | `information` |

#### Why the split layout?

Paper's `SegmentedButtons` works best with 2–4 buttons on mobile widths. With 5 alert types, cramming all into one `SegmentedButtons` component causes text truncation on narrow screens. The design splits them: the 3 most common types get the prominent segmented control, and the 2 less common types sit below as individually selectable chips. Only **one** type is selected across both groups at any time.

### Message TextInput

| Property | Value |
|----------|-------|
| Component | Paper `<TextInput>` |
| Mode | `"outlined"` |
| Placeholder | `"Describe the alert for nearby drivers..."` |
| Multiline | `true` |
| Number of lines | `4` |
| Max length | `280` |
| Min height | `100` (via style) |
| Outline border radius | `12` (via `outlineStyle`) |
| State variable | `message: string` |

### Character Counter

| Property | Value |
|----------|-------|
| Component | Paper `<Text>` |
| Variant | `bodySmall` |
| Color | `theme.colors.onSurfaceVariant` |
| Alignment | `textAlign: "right"` |
| Content | `"{message.length}/280"` |
| Color change | Turns `theme.colors.error` when `message.length >= 260` (warning at 93%) |

### Broadcast Radius Chips

| Property | Value |
|----------|-------|
| Component | Paper `<Chip>` per radius value |
| Layout | `flexDirection: "row"`, `gap: 8` |
| Values | `[5, 10, 15, 20]` (from `RADIUS_OPTIONS` constant) |
| Selected | `selected={radius === r}` |
| Border radius | `20` |
| Default value | From `useSettings().broadcastRadius` (typically `10`) |
| Label | `"{r}km"` (e.g. `"5km"`, `"10km"`) |

### Location Warning

| Property | Value |
|----------|-------|
| Component | Paper `<Text>` |
| Variant | `bodySmall` |
| Color | `theme.colors.error` |
| Content | `"Location not available. Enable location to broadcast."` |
| Visibility | Only when `location === null` (from `useLocation()`) |
| Margin | `paddingHorizontal: 4` |

### Send Button

| Property | Value |
|----------|-------|
| Component | Paper `<Button>` |
| Mode | `"contained"` |
| Icon | `"broadcast"` |
| Label | `"Send Broadcast"` |
| Label style | `fontSize: 16`, `fontWeight: "600"` |
| Content padding | `paddingVertical: 8` |
| Border radius | `12` |
| Margin | `marginTop: 8` |
| Full width | Stretches to fill container (default block-level behavior) |
| Disabled | `!canSend || sending` |
| Loading | `sending` (shows `ActivityIndicator` via Paper's `loading` prop) |
| onPress | Opens confirmation dialog: `setConfirmVisible(true)` |

---

## 5. Alert Type Selection Logic

### Combined SegmentedButtons + Chips

Only **one alert type** is selected at any time. The state variable `alertType: AlertType` governs both the SegmentedButtons and the Chips:

```
User taps "Traffic" in SegmentedButtons
  → alertType = "traffic"
  → SegmentedButtons shows "traffic" as active
  → Accident and General chips show as unselected

User taps "Accident" chip
  → alertType = "accident"
  → SegmentedButtons deselects all (value doesn't match any of its 3 buttons)
  → Accident chip shows as selected
```

**Implementation detail:** Paper's `<SegmentedButtons>` uses `value` prop. When `alertType` is `"accident"` or `"general"`, the SegmentedButtons `value` doesn't match any of its button values, so no segment appears active. This is the correct visual behavior — the active selection is shown on the Chip below instead.

### Alert Type Config (from `constants/alertTypes.ts`)

| AlertType Enum | Label | Icon | Color |
|----------------|-------|------|-------|
| `TRAFFIC` / `"traffic"` | Traffic | `car-clock` | `#F59E0B` (Amber) |
| `ROAD_HAZARD` / `"road_hazard"` | Road Hazard | `alert-octagon` | `#EF4444` (Red) |
| `POLICE` / `"police"` | Police | `shield-alert` | `#3B82F6` (Blue) |
| `ACCIDENT` / `"accident"` | Accident | `car-emergency` | `#DC2626` (Deep Red) |
| `GENERAL` / `"general"` | General | `information` | `#6B7280` (Gray) |

### Default Alert Type

- Defaults to `AlertType.GENERAL` (`"general"`) on screen load.
- Resets to `AlertType.GENERAL` after successful send.

---

## 6. The 280 Character Limit UX

### Why 280?

Mirrors the familiar Twitter/X constraint. Broadcast alerts should be punchy, scannable summaries — not essays. Drivers reading alerts are often driving and need instant comprehension.

### Character Counter Behavior

| Characters Typed | Counter Display | Counter Color |
|-----------------|-----------------|---------------|
| 0 | `0/280` | `onSurfaceVariant` |
| 1–259 | `{n}/280` | `onSurfaceVariant` |
| 260–279 | `{n}/280` | `theme.colors.error` (red warning) |
| 280 | `280/280` | `theme.colors.error` |

### At the Limit

- `maxLength={280}` on `TextInput` prevents the user from typing beyond 280. The OS keyboard simply stops accepting input.
- Pasting text that would exceed 280 characters: the paste is truncated at 280. The user sees the counter at `280/280` in red.
- No toast or error message at the limit — the visual red counter + keyboard blocking is sufficient feedback.

---

## 7. Radius Default from SettingsContext

The `broadcastRadius` field in `SettingsContext` stores the user's preferred default radius (persisted to AsyncStorage under `@drive_lens_settings`):

```
SettingsContext.broadcastRadius → default: 10

BroadcastScreen initializes:
  const { broadcastRadius } = useSettings();
  const [radius, setRadius] = useState(broadcastRadius);
```

**Current implementation note:** The existing `broadcast.tsx` hardcodes `useState(10)`. This should be updated to `useState(broadcastRadius)` to respect the user's saved preference from Profile → Preferences.

### Radius Relationship to Alert Reach

| Radius | Approximate Coverage |
|--------|---------------------|
| 5km | Immediate neighborhood, single estate or CBD zone |
| 10km | Default — covers most of a Nairobi suburb or a stretch of highway |
| 15km | Cross-suburb reach, good for highway alerts |
| 20km | Maximum — intercity highway segments |

---

## 8. Submission Flow

```
User taps "Send Broadcast"
  → setConfirmVisible(true) — opens Dialog

Dialog "Cancel" tapped
  → setConfirmVisible(false) — closes Dialog, returns to form

Dialog "Send" tapped
  → setConfirmVisible(false)
  → Validates: canSend === true && user !== null
  → setSending(true)
      → Button shows ActivityIndicator (loading prop)
      → Button becomes disabled
  → addDoc(collection(db, "alerts"), {
      userId: user.uid,
      userDisplayName: user.displayName || user.email?.split("@")[0] || "Driver",
      message: message.trim(),
      type: alertType,
      location: { latitude: location.latitude, longitude: location.longitude },
      radius: radius,
      createdAt: serverTimestamp(),
    })
  → On SUCCESS:
      → setMessage("")
      → setAlertType(AlertType.GENERAL)
      → setRadius(10)            // resets to default
      → setSnackbar({ visible: true, message: "Alert broadcast sent!" })
  → On ERROR:
      → setSnackbar({ visible: true, message: "Failed to send. Please try again." })
  → FINALLY:
      → setSending(false)
```

---

## 9. Confirmation Dialog

### Layout

```
┌─────────────────────────────────────┐
│                                     │
│  Confirm Broadcast                  │  ← Dialog.Title
│                                     │
│  This will send a **Traffic**       │  ← Dialog.Content
│  alert to all drivers within        │     bodyMedium text
│  10km of your location.             │     alert type label in bold (700)
│                                     │
│              [Cancel]  [Send]       │  ← Dialog.Actions
│                                     │     Cancel = text button
└─────────────────────────────────────┘     Send = text button
```

### Specifications

| Property | Value |
|----------|-------|
| Component | Paper `<Dialog>` wrapped in `<Portal>` |
| Title | `"Confirm Broadcast"` |
| Body | `"This will send a **{type label}** alert to all drivers within {radius}km of your location."` |
| Body bold text | The alert type label is wrapped in `<Text style={{ fontWeight: "700" }}>` |
| Cancel button | Paper `<Button>` (text mode), calls `setConfirmVisible(false)` |
| Send button | Paper `<Button>` (text mode), calls `handleSend()` |
| Dismiss on backdrop tap | `onDismiss={() => setConfirmVisible(false)}` — tapping outside dialog cancels |

---

## 10. Snackbar Feedback

| Event | Message | Duration |
|-------|---------|----------|
| Success | `"Alert broadcast sent!"` | 3000ms |
| Failure | `"Failed to send. Please try again."` | 3000ms |

### Snackbar Specifications

| Property | Value |
|----------|-------|
| Component | Paper `<Snackbar>` |
| Position | Bottom of screen (Paper default) |
| Duration | `3000` ms |
| onDismiss | Resets snackbar state: `{ visible: false, message: "" }` |
| Auto-dismiss | Yes, after duration. Also dismissible by swiping. |

---

## 11. Firebase Data Written

### Firestore Document: `alerts/{autoId}`

| Field | Type | Value | Example |
|-------|------|-------|---------|
| `userId` | `string` | `user.uid` | `"abc123def456"` |
| `userDisplayName` | `string` | `user.displayName` or email prefix or `"Driver"` | `"MwangiK"` |
| `message` | `string` | Trimmed message body (1–280 chars) | `"Heavy traffic on Mombasa Road past Nyayo Stadium"` |
| `type` | `string` | One of `"traffic"`, `"road_hazard"`, `"police"`, `"accident"`, `"general"` | `"traffic"` |
| `location` | `map` | `{ latitude: number, longitude: number }` | `{ latitude: -1.3028, longitude: 36.8264 }` |
| `radius` | `number` | `5 \| 10 \| 15 \| 20` | `10` |
| `createdAt` | `Timestamp` | `serverTimestamp()` | `2026-05-18T14:32:00Z` |

**Note:** The `location` field is stored as a plain map (not a Firestore GeoPoint) in the current implementation. Future optimization may use GeoFirestore or H3 indexing for proximity queries.

---

## 12. Keyboard Handling

| Property | Value |
|----------|-------|
| Wrapper | `KeyboardAvoidingView` |
| iOS behavior | `"padding"` |
| Android behavior | `undefined` (Android adjusts via `windowSoftInputMode` in manifest) |
| Scroll | `ScrollView` wrapping all content |
| Keyboard persist taps | `"handled"` — tapping a button while keyboard is open triggers the button, then dismisses keyboard |
| TextInput focus | Tapping the multiline TextInput opens keyboard. ScrollView scrolls to keep the input visible. |
| Dismissing keyboard | Tapping outside the TextInput (on chips, buttons, etc.) does NOT auto-dismiss. User must explicitly dismiss via "Done" key or tapping a non-focusable area. |

---

## 13. Interaction Micro-Details

| Interaction | Behavior |
|-------------|----------|
| **Tapping a SegmentedButton** | Segment highlights with Paper's built-in animation (checkmark + background). Any previously selected chip deselects. |
| **Tapping a Chip (Accident/General)** | Chip shows selected state (checkmark + tinted background). SegmentedButtons deselects all 3 segments (no `value` match). |
| **Typing in TextInput** | Character counter updates on every keystroke. At 260+ chars, counter turns red. At 280, keyboard input stops. |
| **Pasting text exceeding 280** | Truncated to 280 chars. Counter shows `280/280` in red. |
| **Tapping a radius Chip** | Previously selected chip deselects. New chip shows selected state. Instant, no animation beyond Paper's built-in chip transition. |
| **Tapping "Send Broadcast" when disabled** | Nothing happens. Button appears visually muted (Paper's disabled style: reduced opacity). |
| **Tapping "Send Broadcast" when enabled** | Confirmation dialog slides in (Paper Dialog default animation). |
| **Tapping "Cancel" in dialog** | Dialog dismisses. Form state is completely untouched — user can review and retry. |
| **Tapping "Send" in dialog** | Dialog dismisses immediately. Button enters loading state (spinner replaces icon). On success, form resets. On failure, form state preserved so user can retry. |
| **Tapping outside dialog (backdrop)** | Same as Cancel — dialog dismisses, form preserved. |
| **Hardware back button while dialog is open (Android)** | Dialog dismisses (Paper Dialog default behavior). |
| **Successful send** | Snackbar appears at bottom. Form resets: message cleared, alert type back to General, radius back to default. User can immediately compose another alert. |
| **Failed send** | Snackbar appears. Form state preserved — message, type, and radius are all still set so the user can retry without re-entering everything. |

---

## 14. Error States

| Scenario | Behavior |
|----------|----------|
| **No GPS location** | Warning text below radius section: "Location not available. Enable location to broadcast." in `theme.colors.error`. Send button disabled. |
| **User not authenticated** | Should not be reachable — AuthGate redirects to login. If somehow reached, `handleSend` early-returns (guard: `if (!user) return`). |
| **Firestore write fails (network)** | Snackbar: "Failed to send. Please try again." Form preserved for retry. |
| **Firestore write fails (permission)** | Same snackbar message. The catch block does not distinguish error types — all failures show the same generic message. |
| **Empty message + tap send** | Button is disabled (`canSend = false` when `message.trim().length === 0`). User cannot trigger send. |
| **Location becomes null mid-compose** | If GPS drops while user is composing, `canSend` becomes false, button disables, and warning text appears. Message and type selection are preserved. |

---

## 15. Edge Cases

| Scenario | Behavior |
|----------|----------|
| **User navigates away mid-compose** | React state is lost. If user switches to another tab and comes back, the form resets to defaults (fresh component mount). No draft persistence in v1.0. Future: save draft to AsyncStorage on blur. |
| **User sends alert then immediately switches tabs** | Snackbar may not be visible if the tab switch unmounts the component. The Firestore write still completes — the alert is sent regardless of UI navigation. |
| **User double-taps "Send" in confirmation dialog** | After the first tap, `handleSend` sets `sending = true` immediately. The dialog closes on first tap (`setConfirmVisible(false)`), so the second tap has no target. No duplicate writes. |
| **Very long display name** | `userDisplayName` is written as-is to Firestore. No truncation on the broadcast screen. The Home Dashboard card renderer handles display truncation. |
| **Offline → send → come back online** | Firestore SDK queues the write locally. When the device reconnects, the write is flushed to the server. `serverTimestamp()` resolves to the server time at flush, not the time the user tapped send. User sees success Snackbar even while offline (Firestore resolves the promise from local cache). |
| **Alert type icons not loading** | MaterialCommunityIcons is bundled with Expo — icons load from local asset. No network dependency. |
| **Dark mode** | All colors from `theme.colors.*`. The `TextInput` outlined mode respects theme automatically. SegmentedButtons and Chips use Paper's dark theme tokens. |
| **Screen reader active** | SegmentedButtons announces: "Traffic, Segment 1 of 3, selected." Chips announce: "Accident, not selected." TextInput announces: "Message, text field, 0 of 280 characters." |
| **RTL layout** | Not required for v1.0 (English/Swahili are LTR). Paper components support RTL if needed in future. |

---

## 16. Accessibility

| Element | Label | Role | Notes |
|---------|-------|------|-------|
| Alert Type section label | `"Alert Type"` | `header` | Groups the type selection controls |
| SegmentedButtons | Each segment: `"{label}"` | `button` | Paper announces selected state |
| Accident chip | `"Accident alert type"` | `button` | Selected state announced by Paper |
| General chip | `"General alert type"` | `button` | Selected state announced by Paper |
| Message TextInput | `"Message"` (from label) | `none` (TextInput default) | Screen reader reads placeholder when empty |
| Character counter | `"{n} of 280 characters"` | `text` | `accessibilityLabel` should be set for clarity |
| Radius chips | `"{r} kilometer broadcast radius"` | `button` | Selected state announced |
| Location warning | `"Warning: Location not available. Enable location to broadcast."` | `alert` | `accessibilityRole="alert"` for urgency |
| Send button | `"Send Broadcast"` | `button` | Disabled state announced. Loading state: "Sending broadcast." |
| Dialog title | `"Confirm Broadcast"` | `header` | Focus trapped in dialog when open |
| Dialog Cancel | `"Cancel"` | `button` | |
| Dialog Send | `"Send"` | `button` | |
| Snackbar | `"{message}"` | `alert` | Auto-announced by Paper Snackbar |

---

## 17. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| SegmentedButton selection | Paper built-in: segment background slide + checkmark icon fade | ~200ms | Material default |
| Chip selection | Paper built-in: background tint + checkmark fade | ~200ms | Material default |
| Button loading spinner | `ActivityIndicator` rotation via Paper `loading` prop | Continuous | Linear |
| Dialog appear | Paper Dialog: fade in + scale from 0.9 → 1.0 | ~200ms | `easeOut` |
| Dialog dismiss | Paper Dialog: fade out + scale from 1.0 → 0.9 | ~150ms | `easeIn` |
| Snackbar appear | Paper Snackbar: slide up from bottom | ~250ms | Material standard |
| Snackbar dismiss | Paper Snackbar: slide down | ~200ms | Material standard |
| Character counter color change | Instant — no transition. Text color swaps from `onSurfaceVariant` to `error` at 260 chars | 0ms | N/A |

---

## 18. Design Tokens

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| Background | `#FFFFFF` | `#000000` | Screen background, AppBar background |
| On Surface | `#000000` | `#FFFFFF` | Section labels, AppBar title, TextInput text |
| On Surface Variant | `#60646C` | `#B0B4BA` | Placeholder text, character counter (normal), TextInput helper |
| Primary | `#208AEF` | `#208AEF` | Send button fill, SegmentedButton active tint |
| On Primary | `#FFFFFF` | `#FFFFFF` | Send button text/icon |
| Error | `#DC3545` | `#DC3545` | Location warning text, character counter at limit |
| Surface Variant | `#F0F0F3` | `#212225` | Dialog background, Snackbar background |
| Outline | `#E0E1E6` | `#2E3135` | TextInput outline, unselected chip borders |

### Alert Type Colors (used in Home feed cards, not directly on this screen)

| Type | Color |
|------|-------|
| Traffic | `#F59E0B` |
| Road Hazard | `#EF4444` |
| Police | `#3B82F6` |
| Accident | `#DC2626` |
| General | `#6B7280` |

---

## 19. State Variables Summary

```
alertType: AlertType            — default: AlertType.GENERAL
message: string                 — default: ""
radius: number                  — default: from useSettings().broadcastRadius (10)
confirmVisible: boolean         — default: false (dialog hidden)
sending: boolean                — default: false (not submitting)
snackbar: { visible, message }  — default: { visible: false, message: "" }
```

### Derived State

```
canSend = message.trim().length > 0 && location !== null
```

---

## 20. Context Dependencies

| Context | Hook | Fields Used |
|---------|------|-------------|
| `AuthContext` | `useAuth()` | `user` (uid, displayName, email) |
| `LocationContext` | `useLocation()` | `location` (latitude, longitude) |
| `SettingsContext` | `useSettings()` | `broadcastRadius` (default radius preference) |

---

## 21. Future Enhancements

| Enhancement | Description | Priority |
|-------------|-------------|----------|
| Photo attachment | Allow a camera/gallery photo with the alert (Firebase Storage upload) | P2 |
| Draft persistence | Save compose state to AsyncStorage on tab switch; restore on return | P3 |
| Alert type colors on this screen | Tint the SegmentedButton/Chip with the type's color when selected | P3 |
| Map preview | Small map thumbnail showing the user's broadcast point + radius circle | P2 |
| Broadcast history | "My Broadcasts" section on Profile showing past alerts with delete option | P2 |
| Rate limiting | Client-side cooldown (e.g. 1 broadcast per 2 minutes) to prevent spam; server-side rule in Cloud Functions | P1 |
| Location name | Reverse-geocode user's GPS to show "Broadcasting from: Westlands, Nairobi" | P3 |
| Expiry field | Let user set alert expiry (1hr, 4hr, 12hr); defaults to 12hr per product doc | P2 |
