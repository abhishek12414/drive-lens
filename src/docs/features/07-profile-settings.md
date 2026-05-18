# 07 — Profile & Settings

> **Screen Reference:** `featureScreens/6.jpeg`
> **Route:** `(main)/profile` — 4th tab in bottom navigation
> **Priority:** P1 — Central hub for user identity, preferences, and account management
> **Source File:** `src/app/(main)/profile.tsx`

---

## 1. Purpose

The Profile & Settings screen is the user's identity and configuration hub. It lets drivers view and edit their profile information, customise the app's appearance and notification behaviour, set broadcast preferences, access legal/app information, and sign out. Every setting persists immediately — either to Firestore (profile data) or AsyncStorage (local preferences via `SettingsContext`).

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| PS-1 | As a driver, I want to see my profile at a glance | Avatar with initials, display name, email, and "Member since" date are visible without scrolling |
| PS-2 | As a driver, I want to edit my display name | Tapping "Edit" enables the name field; Cancel discards changes; Save writes to Firestore `users/{uid}` |
| PS-3 | As a driver, I want to switch between light, dark, and system theme | RadioButton.Group updates `SettingsContext.themeMode`; change is instant with no app reload |
| PS-4 | As a driver, I want to toggle push notifications on or off | Paper Switch updates `SettingsContext.notificationsEnabled`; persisted to AsyncStorage |
| PS-5 | As a driver, I want to set my default broadcast radius | Selecting a Chip (5/10/15/20 km) updates `SettingsContext.broadcastRadius`; used as pre-fill on Broadcast screen |
| PS-6 | As a driver, I want to see the app version and access legal pages | About section shows app name, version, and tappable links for Terms and Privacy |
| PS-7 | As a driver, I want to log out of my account | "Log Out" button calls `signOut(auth)` via AuthContext; AuthGate redirects to `(auth)/login` |
| PS-8 | As a driver, I want feedback after every action | Snackbar confirms success or failure for save, logout, and future operations |

---

## 3. UI Layout

```
┌──────────────────────────────────────┐
│ ┌──────────────────────────────────┐ │
│ │  Profile                         │ │  ← Appbar.Header, title bold 700
│ └──────────────────────────────────┘ │
│                                      │
│   ┌──────────────────────────────┐   │  ← ScrollView begins
│   │                              │   │
│   │        ┌──────────┐         │   │
│   │        │    AK     │         │   │  ← Avatar.Text 80px, primary bg
│   │        └──────────┘         │   │
│   │      Abhishek Kumar          │   │  ← titleLarge, onSurface
│   │    abhishek@email.com        │   │  ← bodyMedium, onSurfaceVariant
│   │   Member since May 18, 2026  │   │  ← bodySmall, onSurfaceVariant
│   │                              │   │
│   └──────────────────────────────┘   │
│                                      │
│   ┌──────────────────────────────┐   │  ← Section card: surfaceVariant+40
│   │  Edit Profile                │   │    borderRadius 16, padding 16
│   │  ┌──────────────────────┐    │   │
│   │  │ Display Name         │    │   │  ← TextInput outlined, disabled
│   │  │ Abhishek Kumar       │    │   │    when not editing
│   │  └──────────────────────┘    │   │
│   │  ┌────────────────────┐      │   │
│   │  │  ✏️ Edit            │      │   │  ← Button outlined, icon="pencil"
│   │  └────────────────────┘      │   │    (replaced by Cancel + Save when editing)
│   └──────────────────────────────┘   │
│                                      │
│   ┌──────────────────────────────┐   │  ← Section card
│   │  Appearance                  │   │
│   │  ◉ System default            │   │  ← RadioButton.Group
│   │  ○ Light                     │   │
│   │  ○ Dark                      │   │
│   └──────────────────────────────┘   │
│                                      │
│   ┌──────────────────────────────┐   │  ← Section card
│   │  Preferences                 │   │
│   │                              │   │
│   │  Notifications          [ON] │   │  ← List.Item + Switch
│   │  Receive alerts from nearby  │   │
│   │  drivers                     │   │
│   │  ────────────────────────    │   │  ← Divider
│   │  Default Broadcast Radius    │   │
│   │  [5km] [⬤10km] [15km] [20km]│   │  ← Chip row, selected = filled
│   │                              │   │
│   └──────────────────────────────┘   │
│                                      │
│   ┌──────────────────────────────┐   │  ← Section card
│   │  About                       │   │
│   │  ℹ️ Drive Lens               │   │  ← List.Item, icon=information-outline
│   │    Version 1.0.0             │   │
│   │  ────────────────────────    │   │  ← Divider
│   │  📄 Terms of Service     >   │   │  ← file-document-outline + chevron-right
│   │  ────────────────────────    │   │
│   │  🛡️ Privacy Policy        >   │   │  ← shield-check-outline + chevron-right
│   └──────────────────────────────┘   │
│                                      │
│   ┌──────────────────────────────┐   │
│   │   🚪 Log Out                 │   │  ← Button outlined, icon="logout"
│   └──────────────────────────────┘   │    textColor=error, borderColor=error
│                                      │
│   ┌──────────────────────────────┐   │
│   │  Snackbar: "Profile updated" │   │  ← 2000ms duration, bottom
│   └──────────────────────────────┘   │
│                                      │
│ ┌─────┬─────┬─────┬─────┐          │
│ │Home │Map  │Cast │Prof │          │  ← Bottom Tab Navigator
│ └─────┴─────┴─────┴─────┘          │
└──────────────────────────────────────┘
```

### Edit Mode Active State

```
│   ┌──────────────────────────────┐   │
│   │  Edit Profile                │   │
│   │  ┌──────────────────────┐    │   │
│   │  │ Display Name         │    │   │  ← TextInput outlined, ENABLED
│   │  │ Abhishek Kumar|      │    │   │    focus border = primary color
│   │  └──────────────────────┘    │   │
│   │  ┌─────────┐ ┌──────────┐   │   │
│   │  │ Cancel  │ │   Save   │   │   │  ← row: outlined + contained
│   │  └─────────┘ └──────────┘   │   │    flex: 1 each, gap 12
│   └──────────────────────────────┘   │
```

---

## 4. Component Hierarchy

```
SafeAreaView (edges=["top"])
└── Appbar.Header (elevated=false, background=theme.background)
    └── Appbar.Content (title="Profile", titleStyle bold 700)
└── ScrollView (paddingHorizontal=16, paddingBottom=40, gap=16)
    ├── View.profileSection (alignItems=center, paddingVertical=24, gap=6)
    │   ├── Avatar.Text (size=80, label=initials, bg=primary)
    │   ├── Text variant="titleLarge"
    │   ├── Text variant="bodyMedium" (email)
    │   └── Text variant="bodySmall" (member since)
    ├── View.section (Edit Profile card)
    │   ├── Text variant="titleSmall" ("Edit Profile")
    │   ├── TextInput (mode="outlined", disabled=!editing)
    │   └── Button "Edit" OR View.editActions [Cancel, Save]
    ├── View.section (Appearance card)
    │   ├── Text variant="titleSmall" ("Appearance")
    │   └── RadioButton.Group
    │       ├── RadioButton.Item "System default" value="system"
    │       ├── RadioButton.Item "Light" value="light"
    │       └── RadioButton.Item "Dark" value="dark"
    ├── View.section (Preferences card)
    │   ├── Text variant="titleSmall" ("Preferences")
    │   ├── List.Item (Notifications + Switch)
    │   ├── Divider
    │   └── View.radiusSetting
    │       ├── Text "Default Broadcast Radius"
    │       └── View.radiusRow [Chip 5km, Chip 10km, Chip 15km, Chip 20km]
    ├── View.section (About card)
    │   ├── Text variant="titleSmall" ("About")
    │   ├── List.Item (appName, "Version 1.0.0", icon=information-outline)
    │   ├── Divider
    │   ├── List.Item (Terms of Service, chevron-right)
    │   ├── Divider
    │   └── List.Item (Privacy Policy, chevron-right)
    └── Button "Log Out" (mode=outlined, icon=logout, error color)
└── Snackbar (visible, duration=2000)
```

---

## 5. Field Specifications

### Display Name TextInput

| Property | Value |
|----------|-------|
| Label | `"Display Name"` |
| Mode | `outlined` |
| Disabled | `true` when `editing === false`; `false` when editing |
| Outline border radius | `12` (via `outlineStyle`) |
| Max length | None enforced in v1.0 (see edge cases for long names) |
| Auto-capitalize | `words` (capitalize first letter of each word) |
| Keyboard type | `default` |
| Validation | Empty string is allowed (falls back to "Driver" display) |
| Value source | Firestore `users/{uid}.displayName`, loaded on mount via `getDoc` |

---

## 6. Section Card Styling

All section cards share the same visual treatment:

| Token | Value |
|-------|-------|
| Background | `theme.colors.surfaceVariant + "40"` (40% hex opacity = ~25% visual opacity) |
| Border radius | `16` |
| Padding | `16` |
| Internal gap | `8` |
| Section title | `titleSmall`, fontWeight `600`, marginBottom `4` |

---

## 7. State Management

### Local State (useState)

| State | Type | Initial | Purpose |
|-------|------|---------|---------|
| `displayName` | `string` | `""` | Current name in the TextInput |
| `editing` | `boolean` | `false` | Controls whether name field is editable |
| `saving` | `boolean` | `false` | Loading state for save operation |
| `snackbar` | `{ visible: boolean, message: string }` | `{ visible: false, message: "" }` | Snackbar feedback state |

### Context State (SettingsContext)

| Value | Type | Default | Storage |
|-------|------|---------|---------|
| `themeMode` | `"system" \| "light" \| "dark"` | `"system"` | AsyncStorage `@drive_lens_settings` |
| `notificationsEnabled` | `boolean` | `true` | AsyncStorage `@drive_lens_settings` |
| `broadcastRadius` | `number` | `10` | AsyncStorage `@drive_lens_settings` |

### Context State (AuthContext)

| Value | Type | Purpose |
|-------|------|---------|
| `user` | `User \| null` | Firebase Auth user object — provides `uid`, `email`, `metadata.creationTime` |
| `logout` | `() => Promise<void>` | Calls `signOut(auth)` |

---

## 8. Data Flow

### Profile Load (on mount)

```
Component mounts
  → useEffect fires (dependency: [user])
  → Guard: if (!user) return
  → getDoc(doc(db, "users", user.uid))
  → If snapshot exists:
      → setDisplayName(snap.data().displayName || "")
  → If snapshot does not exist:
      → displayName stays "" → avatar shows email initials
```

### Profile Save

```
User taps "Save"
  → Guard: if (!user) return
  → setSaving(true)
  → updateDoc(doc(db, "users", user.uid), { displayName: displayName.trim() })
  → On success:
      → setEditing(false)
      → setSnackbar("Profile updated")
  → On failure:
      → setSnackbar("Failed to save")
  → finally: setSaving(false)
```

### Theme Change

```
User taps RadioButton.Item
  → RadioButton.Group onValueChange fires
  → updateThemeMode(value as ThemeMode)
  → SettingsContext persist() → AsyncStorage.setItem
  → Root _layout.tsx useResolvedColorScheme() re-evaluates
  → PaperProvider receives new theme → entire app re-renders with new colours
  → Change is instant — no loading state
```

### Notifications Toggle

```
User taps Switch
  → updateNotifications(!notificationsEnabled)
  → SettingsContext persist() → AsyncStorage.setItem
  → AuthGate in _layout.tsx:
      → If enabled: registerForPushNotifications + addNotificationListeners
      → If disabled: cleanup function removes listeners
      → Push token remains in Firestore (not deleted)
```

### Broadcast Radius Change

```
User taps a Chip (e.g. 15km)
  → updateBroadcastRadius(15)
  → SettingsContext persist() → AsyncStorage.setItem
  → Broadcast screen reads broadcastRadius as pre-selected default
```

### Logout

```
User taps "Log Out"
  → handleLogout()
  → await logout() — calls signOut(auth)
  → On success:
      → onAuthStateChanged fires in AuthContext → user = null
      → AuthGate detects !user → router.replace("/(auth)/login")
  → On failure:
      → setSnackbar("Failed to log out")
```

---

## 9. Interaction Micro-Details

| Interaction | Behaviour |
|-------------|-----------|
| **Tapping "Edit" button** | `setEditing(true)` → TextInput becomes enabled, keyboard opens, cursor at end of text. Button row changes to Cancel + Save |
| **Tapping "Cancel"** | `setEditing(false)` → TextInput disabled again. **Note**: current implementation does NOT revert the text — the value in state stays. Future: reset to last-saved value |
| **Tapping "Save"** | Triggers `handleSaveProfile()`. Button shows `<ActivityIndicator>` via Paper's `loading` prop. Disabled while saving |
| **Tapping a RadioButton** | Instant theme switch. Active radio fills with primary color. Previously active radio empties |
| **Tapping Notifications Switch** | Toggle slides with spring animation (Paper default). Thumb color: primary when on, surfaceVariant when off |
| **Tapping a Radius Chip** | Selected chip gets filled background (Paper `selected` prop). Other chips become outlined. Haptic feedback (future) |
| **Tapping "Terms of Service"** | Opens URL in `expo-web-browser`. If URL not configured, show Snackbar "Coming soon" |
| **Tapping "Privacy Policy"** | Same as Terms — opens in `expo-web-browser` |
| **Tapping "Log Out"** | Immediate action — no confirmation dialog in v1.0. Future: add confirmation AlertDialog |
| **Scrolling** | Content scrolls vertically. Appbar stays fixed (outside ScrollView). Bottom tabs stay fixed |
| **Pull to refresh** | Not implemented in v1.0. Profile data loads once on mount |

---

## 10. Initials Extraction Logic

The avatar displays extracted initials from the user's display name or email:

```typescript
const initials = (displayName || user?.email || "?")
  .split(" ")
  .map((w) => w[0])
  .join("")
  .toUpperCase()
  .slice(0, 2);
```

| Input | Output | Explanation |
|-------|--------|-------------|
| `"Abhishek Kumar"` | `"AK"` | First letter of each word, max 2 |
| `"Abhishek"` | `"A"` | Single word → single initial |
| `"John Michael Doe"` | `"JM"` | 3 words → 3 initials → sliced to 2 |
| `""` (empty name) + email `"john@test.com"` | `"J"` | Falls back to email, splits on spaces (email has none), takes first char |
| `""` + no email | `"?"` | Ultimate fallback |

---

## 11. Error States

### Profile Save Errors

| Condition | User Feedback | Technical Detail |
|-----------|---------------|------------------|
| Save succeeds | Snackbar: "Profile updated" (2s) | `updateDoc` resolves |
| Save fails (network) | Snackbar: "Failed to save" (2s) | `updateDoc` throws; caught in try/catch |
| Save fails (permission) | Snackbar: "Failed to save" (2s) | Firestore rules deny write |
| Save while offline | Firestore SDK queues write locally; resolves when online | User sees success immediately (Firestore offline cache) |

### Logout Errors

| Condition | User Feedback | Technical Detail |
|-----------|---------------|------------------|
| Logout succeeds | No snackbar — immediate redirect to login | `signOut` resolves → `onAuthStateChanged` fires |
| Logout fails | Snackbar: "Failed to log out" (2s) | Rare — usually network issues with token revocation |

### Profile Load Errors

| Condition | Behaviour |
|-----------|-----------|
| Firestore read fails on mount | `displayName` stays `""` → shows "Driver" as name, email initials in avatar. Silent failure (no snackbar in v1.0) |
| User doc doesn't exist | Same as above — `snap.exists()` returns false |

---

## 12. Edge Cases

| Scenario | Behaviour |
|----------|-----------|
| **No display name set** | Name shows "Driver" (hardcoded fallback in JSX). Avatar shows initials from email address |
| **Very long display name** (50+ chars) | `titleLarge` text wraps naturally. No truncation. TextInput scrolls horizontally when editing |
| **Display name is only whitespace** | `trim()` on save → stored as `""` → falls back to "Driver" |
| **Saving empty string** | Allowed — user can clear their name. Reverts to "Driver" display |
| **Rapid theme toggles** | Each toggle triggers async AsyncStorage write + synchronous state update. Last write wins. No debounce needed (writes are fast) |
| **User has no `creationTime` metadata** | `formatDate(undefined)` returns `"—"` (fallback from `helpers/date.ts`) |
| **Offline theme/preference changes** | Work immediately — AsyncStorage is local. No network required |
| **Offline profile save** | Firestore SDK caches write locally, syncs when online. User sees "Profile updated" immediately |
| **Multiple devices** | Profile changes sync via Firestore. Preferences (theme, radius, notifications) are device-local (AsyncStorage) — intentionally not synced |
| **User presses back during save** | Save continues in background. If screen unmounts, state update on unmounted component → React warning (future: add cleanup) |
| **Email with special chars in initials** | `.split(" ").map(w => w[0])` → first char of email (e.g., `"1"` for `1user@test.com`) |
| **Dark mode → avatar contrast** | Avatar uses `theme.colors.primary` (#208AEF) as background — readable on both light and dark surfaces. White text on blue |

---

## 13. Accessibility

| Element | `accessibilityLabel` | `accessibilityRole` | Notes |
|---------|---------------------|---------------------|-------|
| Avatar | `"Profile avatar, initials {initials}"` | `image` | Decorative but useful for screen readers |
| Display name (read mode) | Auto from `Text` component | `text` | — |
| Email text | Auto from `Text` component | `text` | — |
| Display Name TextInput | `"Display Name"` (from label prop) | — (TextInput default) | Paper handles this |
| Edit button | `"Edit display name"` | `button` | — |
| Cancel button | `"Cancel editing"` | `button` | — |
| Save button | `"Save display name"` | `button` | Announces `loading` state via Paper |
| RadioButton items | Auto from `label` prop | `radio` | Paper RadioButton.Item handles group semantics |
| Notifications switch | `"Toggle notifications"` | `switch` | Paper Switch announces on/off state |
| Radius chips | `"{radius} kilometer radius"` | `button` | `selected` state announced |
| Terms of Service | `"Terms of Service, opens in browser"` | `link` | — |
| Privacy Policy | `"Privacy Policy, opens in browser"` | `link` | — |
| Log Out button | `"Log out of Drive Lens"` | `button` | — |
| Snackbar | Auto-announced by Paper | `alert` | Duration 2000ms — sufficient for screen reader |

### Focus Order

Logical top-to-bottom flow following visual layout: Avatar section → Edit Profile section → Appearance → Preferences → About → Log Out.

---

## 14. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Section cards appearing | None (instant render on mount) | — | — |
| Edit → Cancel/Save transition | Layout animation (future: `LayoutAnimation.configureNext`) | 200ms | `easeInOut` |
| Theme switch | Instant colour change across all components via Paper's theme reactivity | 0ms | — |
| Switch toggle | Spring animation (Paper default) | ~250ms | Spring |
| Chip selection | Background fill fade (Paper default) | 200ms | `easeInOut` |
| Snackbar enter | Slide up from bottom | 250ms | `easeOut` |
| Snackbar exit | Slide down + fade out | 200ms | `easeIn` |
| Logout redirect | Screen transition via expo-router (`replace`) — no back navigation | 300ms | Platform default |

---

## 15. Design Tokens

| Token | Light Theme | Dark Theme |
|-------|-------------|------------|
| Screen background | `#FFFFFF` | `#000000` |
| Section card background | `#F0F0F3` at 25% opacity (`+"40"`) | `#212225` at 25% opacity |
| Section card border radius | `16` | `16` |
| Avatar background | `#208AEF` (primary) | `#208AEF` (primary) |
| Avatar text | `#FFFFFF` (Paper default on primary) | `#FFFFFF` |
| Display name text | `#000000` (onSurface) | `#FFFFFF` (onSurface) |
| Email text | `#60646C` (onSurfaceVariant) | `#B0B4BA` (onSurfaceVariant) |
| Member since text | `#60646C` (onSurfaceVariant) | `#B0B4BA` (onSurfaceVariant) |
| Section title text | `#000000` (onSurface) | `#FFFFFF` (onSurface) |
| RadioButton active | `#208AEF` (primary) | `#208AEF` |
| Switch active track | `#208AEF` (primary) | `#208AEF` |
| Chip selected bg | `#208AEF` (primary) | `#208AEF` |
| Log Out text | `#DC3545` (error) | `#DC3545` (error) |
| Log Out border | `#DC3545` (error) | `#DC3545` (error) |
| Snackbar background | Paper default (inverse surface) | Paper default |
| Divider | `#E0E1E6` (outline) | `#2E3135` (outline) |

---

## 16. Implementation Notes

| Aspect | Detail |
|--------|--------|
| **Source file** | `src/app/(main)/profile.tsx` (already implemented) |
| **Constants** | `appName` imported from `@/constants` → `"Drive Lens"` |
| **Date helper** | `formatDate` from `@/helpers/date.ts` — formats `user.metadata.creationTime` to `"May 18, 2026"` style |
| **Radius options** | `const RADIUS_OPTIONS = [5, 10, 15, 20]` defined at top of file |
| **expo-web-browser** | Needed for Terms/Privacy links — `WebBrowser.openBrowserAsync(url)`. Not yet wired (onPress is empty `() => {}`) |
| **Future: Send Feedback** | Will be added as a List.Item in the About section or as a separate section. See `09-feedback-system.md` |
| **Future: Confirmation dialog** | Logout should show a confirmation dialog before signing out |
| **Future: Edit cancel revert** | Cancel should revert `displayName` to the last-saved value, not keep the edited text |
| **Testing key** | AsyncStorage key: `@drive_lens_settings` — clear to reset preferences: `AsyncStorage.removeItem("@drive_lens_settings")` |
