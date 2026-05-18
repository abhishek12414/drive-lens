# Drive Lens — Build Plan

> **Design Library:** React Native Paper (v5, Material Design 3)
> Built-in `MD3LightTheme` / `MD3DarkTheme`, 50+ ready-to-use components, battle-tested with Expo SDK 55.

---

## Phase 0: Fix Foundation & Setup

> Fix existing bugs, install missing deps, set up the design library and Firebase.

### 0.1 — Fix broken imports & constants

- [x] Renamed `src/commonComponents/` → `src/components/` (matches existing `@/components/*` imports)
- [x] Fixed `constants/index.ts` — removed phantom exports, now exports `common` + `theme`
- [x] Fixed `appName` in `constants/common.ts` — `"Wealthink"` → `"Drive Lens"`
- [x] FormField and SubmitButton will be properly rebuilt in Phase 1

### 0.2 — Install missing dependencies

- [x] Installed: `react-native-paper`, `@expo/vector-icons`, `expo-font`
- [x] Installed: `formik`, `yup`, `firebase`, `libphonenumber-js`, `@react-native-async-storage/async-storage`

### 0.3 — Set up React Native Paper with light/dark theme

- [x] Created `src/lib/theme.ts` — custom `lightTheme` and `darkTheme` extending MD3 themes with Drive Lens brand colors
- [x] Updated `src/app/_layout.tsx` — wrapped app in `<PaperProvider>` with theme switching via `useColorScheme()`
- [x] Updated `AGENTS.md` to reflect `components/` rename and new directories

### 0.4 — Set up Firebase

- [x] Created `src/lib/firebaseSetup.ts` — Firebase app init with Auth, Firestore, Storage exports
- [x] Config uses placeholder values (to be replaced with actual Firebase project credentials)

---

## Phase 1: Common Components (Formik + Paper)

> Build the reusable form system and shared UI components using React Native Paper widgets.

### 1.1 — FormField component (`src/components/form/formField.tsx`)

- [x] Built generic form field wrapping Paper's `<TextInput>` with outlined mode
- [x] Integrated with Formik via `useField()` — binds value, onChange, onBlur
- [x] Shows validation errors via Paper's `<HelperText type="error">`
- [x] Supports: text, email, password (show/hide toggle), phone, multiline
- [x] Theme-aware automatically via Paper

### 1.2 — SubmitButton component (`src/components/form/submitButton.tsx`)

- [x] Built using Paper's `<Button>` with configurable mode (contained/outlined/text/elevated/tonal)
- [x] Integrated with Formik — auto-disabled when invalid/submitting, loading spinner via Paper's `loading` prop
- [x] Supports custom icon

### 1.3 — Additional shared components

- [x] Created `src/components/ScreenWrapper.tsx` — SafeAreaView + optional ScrollView with consistent padding
- [x] Created `src/components/LoadingOverlay.tsx` — full-screen loading with Paper's `<ActivityIndicator>`
- [x] Created `src/components/AlertDialog.tsx` — confirmation dialog using Paper's `<Portal>` + `<Dialog>`

---

## Phase 2: Authentication Feature

> Login, Signup, Forgot Password — screens, navigation, and Firebase Auth integration.

### 2.1 — Auth navigation structure

- [x] Created `src/app/(auth)/_layout.tsx` — Stack navigator with slide animation, no headers
- [x] Created `src/app/(auth)/login.tsx`
- [x] Created `src/app/(auth)/signup.tsx`
- [x] Created `src/app/(auth)/forgot-password.tsx`
- [x] Updated root `_layout.tsx` — `AuthGate` component conditionally routes to auth or main based on Firebase auth state

### 2.2 — Login screen

- [x] UI: App name header, email field, password field (show/hide toggle), Login button, Forgot Password + Sign Up links
- [x] Formik + `loginValidationSchema` integration
- [x] Firebase `signInWithEmailAndPassword()` with error handling (invalid credentials, too many attempts)

### 2.3 — Signup screen

- [x] UI: App name header, email/password/confirm password fields, Sign Up button, Login link
- [x] Formik + `signupValidationSchema` integration
- [x] Firebase `createUserWithEmailAndPassword()` → creates user doc in Firestore
- [x] Error handling (email in use, weak password)

### 2.4 — Forgot Password screen

- [x] UI: Header, email field, Send Reset Link button, Back to Login link
- [x] Added `forgotPasswordValidationSchema` to `helpers/validation/auth.ts`
- [x] Firebase `sendPasswordResetEmail()` with success state UI
- [x] Error handling (user not found)

### 2.5 — Auth context & state management

- [x] Created `src/context/AuthContext.tsx` — provides `{ user, loading, login, signup, logout, resetPassword }`
- [x] `onAuthStateChanged()` listener for reactive auth state
- [x] `AuthProvider` wraps app in root `_layout.tsx`

---

## Phase 3: Main App Navigation & Home Dashboard

> Set up the main tab navigation and build the home screen with the alert feed.

### 3.1 — Main tab navigation

- [x] Created `src/app/(main)/_layout.tsx` — expo-router `<Tabs>` with 4 tabs: Home, Nearby, Broadcast, Profile
- [x] Material Community Icons for each tab (outline/filled variants for focus states)
- [x] Theme-aware tab bar colors (surface background, primary active tint)

### 3.2 — Home Dashboard screen (`src/app/(main)/index.tsx`)

- [x] AppBar with "Drive Lens" title + notification bell icon
- [x] Real-time alert feed via Firestore `onSnapshot` listener — `<Card>` components with alert type chips, timestamps, distance
- [x] Pull-to-refresh, empty state with icon/message
- [x] `getTimeAgo()` helper for relative timestamps
- [x] Placeholder screens created for map, broadcast, profile tabs

### 3.3 — Alert/Broadcast data model

- [x] Created `src/constants/alertTypes.ts` — 5 alert types (Traffic, Road Hazard, Police, Accident, General) with icons and colors
- [x] Created `src/interface/alert.ts` — `AlertData`, `GeoLocation`, `UserProfile` interfaces
- [x] Created `src/helpers/geo.ts` — Haversine formula distance calculation + `formatDistance()` helper

---

## Phase 4: Map & Nearby Resources

> Location-based features — show nearby automotive resources and drivers on a map.

### 4.1 — Location permissions & setup

- [x] Installed `expo-location` and `react-native-maps`
- [x] Created `src/context/LocationContext.tsx` — permission request, current position, `watchPositionAsync` with 100m/30s intervals
- [x] `LocationProvider` added to root `_layout.tsx`

### 4.2 — Map screen (`src/app/(main)/map.tsx`)

- [x] MapView centered on user location with 10km radius circle overlay
- [x] Markers for nearby resources with tap-to-select bottom card
- [x] Filter chips: All, Gas, Mechanic, Car Wash, Parking
- [x] Searchbar for filtering resources by name
- [x] Location error state with permission prompt

### 4.3 — Nearby resources list view

- [x] Toggle between map and list view via AppBar action
- [x] List view with Paper `<Card>` components showing resource name, type icon, distance
- [x] Empty state for no results

---

## Phase 5: Broadcast Messaging

> Allow drivers to send alerts/messages to nearby drivers within 10km.

### 5.1 — Broadcast creation screen (`src/app/(main)/broadcast.tsx`)

- [x] Alert type selector via `<SegmentedButtons>` (Traffic, Road Hazard, Police) + overflow `<Chip>` (Accident, General)
- [x] Multiline message input with 280 char limit and character counter
- [x] Broadcast radius selector: 5km / 10km / 15km / 20km chips
- [x] Firebase `addDoc` to `alerts` collection with user location GeoPoint
- [x] Confirmation `<Dialog>` before sending with alert summary
- [x] Success/error `<Snackbar>` feedback
- [x] Location check — disabled send when location unavailable

### 5.2 — Broadcast types & categories

- [x] Already created in Phase 3 (`src/constants/alertTypes.ts`) — 5 types with icons and colors

### 5.3 — Push notifications

- [x] Installed `expo-notifications`, `expo-device`, `expo-constants`
- [x] Created `src/lib/notifications.ts` — `registerForPushNotifications()`, `sendLocalNotification()`, `addNotificationListeners()`
- [x] Android notification channel "Driver Alerts" with brand color
- [x] Auto-registers push token on login, stores to Firestore user doc
- [x] Notification listeners wired in root `_layout.tsx` AuthGate
- [x] Added `expo-notifications` plugin to `app.json`

---

## Phase 6: Profile & Settings

> User profile management and app settings.

### 6.1 — Profile screen (`src/app/(main)/profile.tsx`)

- [x] Avatar with initials, display name, email, member since date
- [x] Edit profile — inline edit with display name TextInput, save to Firestore
- [x] Success/error Snackbar feedback

### 6.2 — Settings (integrated into Profile screen)

- [x] Appearance section — RadioButton group: System / Light / Dark theme
- [x] Notifications toggle — Paper's `<Switch>`
- [x] Default broadcast radius — chip selector (5/10/15/20km)
- [x] Created `src/context/SettingsContext.tsx` — persists to AsyncStorage
- [x] `SettingsProvider` added to root `_layout.tsx`
- [x] Logout button with error color

### 6.3 — App Info (integrated into Profile screen)

- [x] App version display
- [x] Terms of Service and Privacy Policy list items with navigation chevrons

---

## Phase 7: Polish & Production

> Final refinements before release.

### 7.1 — Cleanup & routing

- [x] Removed old `explore.tsx` screen (no longer in navigation)
- [x] Replaced old `index.tsx` with `<Redirect>` to auth flow
- [x] Updated barrel exports (`constants/index.ts`, `interface/index.ts`) to include new modules
- [x] TypeScript compilation clean (only pre-existing CSS module web warning)

### 7.2 — Theme refinement

- [x] Brand colors defined in `src/lib/theme.ts` (primary `#208AEF`)
- [x] Light and dark themes with full MD3 color overrides
- [x] All screens use Paper's `useTheme()` — theme switching works automatically
- [x] **Fixed:** Settings theme toggle now actually controls the app theme (system/light/dark) via `useResolvedColorScheme()` in root layout
- [x] Generated Drive Lens branded app icon (steering wheel + broadcast waves)
- [x] Generated Drive Lens splash screen icon
- [x] Updated `app.json` — new icon, splash image, app name "Drive Lens", iOS bundleIdentifier, Android package

### 7.3 — Error handling & edge cases

- [x] Auth error handling on all 3 auth screens (invalid credentials, email in use, etc.)
- [x] Empty states on Home feed, Map list, and resources
- [x] Location error state on Map screen
- [x] Broadcast validation (location required, message required)
- [x] **Offline banner** — `OfflineBanner` component using `useNetworkStatus()` hook, shown at top of all main screens
- [x] **Loading skeletons** — `SkeletonCard` component with pulsing Reanimated animation, shown in Home feed during initial Firestore load
- [x] **Fixed:** Home feed distance now uses actual user location instead of hardcoded (0,0)

### 7.4 — Performance & production readiness

- [x] Created `firestore.indexes.json` — composite indexes for alerts (by createdAt, by type+createdAt, by userId+createdAt)
- [x] Created `firestore.rules` — security rules: users can only write own doc, alerts require auth + message ≤ 280 chars
- [x] Created `eas.json` — EAS Build config for development, preview (APK), and production profiles
- [ ] Deploy Firebase indexes: `firebase deploy --only firestore:indexes`
- [ ] Deploy Firebase rules: `firebase deploy --only firestore:rules`
- [ ] Build development client: `npx eas build --profile development --platform android`
- [ ] Build production: `npx eas build --profile production --platform all`

---

## Execution Order

| Step | Phase | Description |
|------|-------|-------------|
| 1 | **Phase 0** | Fix foundation — broken imports, missing deps, Paper + Firebase setup |
| 2 | **Phase 1** | Common components — FormField, SubmitButton, shared UI |
| 3 | **Phase 2** | Auth — Login, Signup, Forgot Password, Firebase Auth |
| 4 | **Phase 3** | Navigation + Home Dashboard — tabs, alert feed |
| 5 | **Phase 4** | Map & Nearby — geolocation, map, resources |
| 6 | **Phase 5** | Broadcast — send alerts to nearby drivers |
| 7 | **Phase 6** | Profile & Settings — user management, preferences |
| 8 | **Phase 7** | Polish — theme refinement, error handling, testing |

---

*We execute one phase at a time. After each phase, we verify everything works before moving to the next.*
