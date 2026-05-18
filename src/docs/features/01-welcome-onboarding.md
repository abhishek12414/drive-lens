# 01 — Welcome & Onboarding

> **Screen Reference:** `featureScreens/1.jpeg`
> **Route:** First-launch only (not a persistent route — shown once, then never again)
> **Priority:** P1 — First impression of the app

---

## 1. Purpose

The Welcome/Onboarding screen is the **very first thing a new user sees** after installing Drive Lens. It introduces the app's core value proposition in a quick, swipeable flow and asks for critical permissions before directing the user to Sign Up or Login.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| WO-1 | As a new user, I want to understand what Drive Lens does in under 10 seconds | Onboarding has max 3 slides with concise copy and illustrations |
| WO-2 | As a new user, I want to be asked for location permission with context | A permission screen explains *why* location is needed before the system dialog |
| WO-3 | As a returning user, I should never see onboarding again | Onboarding completion is persisted to AsyncStorage; subsequent launches skip to login/main |
| WO-4 | As a new user, I want to jump to Sign Up or Login easily | Both CTAs are visible on the final slide |

---

## 3. UI Layout — Slide-by-Slide Breakdown

### Slide 1: Hero / Brand Introduction

```
┌─────────────────────────┐
│                         │
│    [Drive Lens Logo]    │
│     Steering wheel +    │
│     broadcast waves     │
│                         │
│  "Drive Lens"           │
│  Your Road. Your Voice. │
│                         │
│     ● ○ ○               │
│                         │
│   [Skip →]              │
└─────────────────────────┘
```

**Details:**
- **Logo**: Drive Lens branded icon (steering wheel with broadcast waves) — same asset used for app icon.
- **Title**: "Drive Lens" in `headlineLarge`, brand primary color `#208AEF`.
- **Tagline**: "Your Road. Your Voice." in `bodyLarge`, secondary text color.
- **Pagination dots**: 3 dots at bottom, active dot = primary color, inactive = outline color.
- **Skip button**: Top-right or bottom-right, text style, takes user directly to the final slide.

### Slide 2: Core Feature — Broadcast Alerts

```
┌─────────────────────────┐
│                         │
│  [Illustration:         │
│   Phone with map and    │
│   alert broadcast waves │
│   reaching other phones]│
│                         │
│  "Alert Drivers Near    │
│   You Instantly"        │
│                         │
│  Share traffic jams,    │
│  hazards, police checks │
│  with everyone within   │
│  10 km.                 │
│                         │
│     ○ ● ○               │
│                         │
└─────────────────────────┘
```

**Details:**
- **Illustration**: Stylized map with concentric rings showing alert propagation to nearby phones.
- **Headline**: "Alert Drivers Near You Instantly" — `titleLarge`, `onSurface` color.
- **Body**: 2 lines max. Mentions the 3 most common alert types. `bodyMedium`, `onSurfaceVariant`.
- **No CTA on this slide** — user swipes to continue.

### Slide 3: Core Feature — Discover Resources + CTA

```
┌─────────────────────────┐
│                         │
│  [Illustration:         │
│   Map with pins for     │
│   gas stations,         │
│   mechanics, parking]   │
│                         │
│  "Find What You Need,   │
│   When You Need It"     │
│                         │
│  Fuel, mechanics, car   │
│  wash — all within      │
│  reach.                 │
│                         │
│     ○ ○ ●               │
│                         │
│  [Get Started]          │
│  Already have an        │
│  account? Login         │
└─────────────────────────┘
```

**Details:**
- **Illustration**: Map with category-colored pins (amber for gas, blue for mechanics, etc.).
- **"Get Started" button**: Paper `<Button mode="contained">`, full width, navigates to Sign Up.
- **"Login" link**: Text link below the button, navigates to Login screen.
- **After tapping either CTA**: Set `@drive_lens_onboarded = true` in AsyncStorage.

---

## 4. Interaction Details

### Swipe Navigation
- Horizontal `FlatList` or `ScrollView` with `pagingEnabled`.
- Pagination dots update as user swipes.
- Swipe velocity > threshold auto-snaps to next/prev slide.

### Skip Button
- Visible on slides 1 and 2 only (hidden on slide 3 since CTAs are already present).
- Tapping "Skip" scrolls to slide 3 with a smooth animation (300ms).

### Permission Pre-Ask (between slide 2 and 3, or after "Get Started")
- **Location permission**: Show a custom explanation screen *before* triggering the native permission dialog:
  - Icon: `map-marker-radius`
  - Title: "Enable Location"
  - Body: "Drive Lens uses your location to show alerts and resources near you. Your location is never shared publicly."
  - CTA: "Allow Location" → triggers `Location.requestForegroundPermissionsAsync()`
  - Skip link: "Not now" → continues without location (map will show error state)
- **Notification permission** (iOS only — Android grants at install):
  - Icon: `bell-ring`
  - Title: "Stay Updated"
  - Body: "Get notified when drivers near you broadcast safety alerts."
  - CTA: "Allow Notifications" → triggers `Notifications.requestPermissionsAsync()`
  - Skip link: "Maybe later"

---

## 5. Persistence Logic

```typescript
const ONBOARDING_KEY = "@drive_lens_onboarded";

// On app launch:
const hasOnboarded = await AsyncStorage.getItem(ONBOARDING_KEY);
if (hasOnboarded === "true") {
  // Skip onboarding → go to auth/main flow
} else {
  // Show onboarding
}

// After user completes onboarding:
await AsyncStorage.setItem(ONBOARDING_KEY, "true");
```

---

## 6. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Logo entrance (slide 1) | Scale from 0.8 → 1.0 + fade in | 600ms | `easeOut` |
| Tagline (slide 1) | Fade in + slide up 10px | 400ms, 200ms delay | `easeOut` |
| Illustrations (slides 2–3) | Fade in on slide enter | 300ms | `easeOut` |
| "Get Started" button (slide 3) | Scale from 0.95 → 1.0 + fade in | 300ms, 100ms delay | `spring` |
| Pagination dots | Width animation: 8px → 24px for active | 200ms | `easeInOut` |

---

## 7. Edge Cases

| Scenario | Behavior |
|----------|----------|
| User kills app mid-onboarding | Onboarding shows again on next launch (not persisted until CTA is tapped) |
| User denies location permission | Continue to auth flow; Map screen shows "Location Required" error state |
| User denies notification permission | Continue normally; can re-enable later in Profile → Preferences |
| Device is offline during onboarding | Onboarding works fully offline (no network calls). Auth screen will show error if user tries to login/signup |
| Very small screen (< 320px width) | Illustrations scale down; text remains readable. Test on SE-sized devices |
| Dark mode during onboarding | Onboarding follows system theme. Illustrations should work on both light and dark backgrounds |

---

## 8. Implementation Notes

| Aspect | Detail |
|--------|--------|
| **Route** | Not a route in `(auth)` or `(main)`. Conditionally rendered in root `_layout.tsx` based on AsyncStorage flag, *before* AuthGate |
| **Components needed** | `OnboardingSlide` (reusable), `PaginationDots`, `PermissionScreen` |
| **Dependencies** | `AsyncStorage` (already installed), `react-native-reanimated` for animations |
| **Testing** | Clear AsyncStorage key to re-trigger: `AsyncStorage.removeItem("@drive_lens_onboarded")` |

---

## 9. Design Tokens

| Token | Light | Dark |
|-------|-------|------|
| Background | `#FFFFFF` | `#000000` |
| Title text | `#208AEF` (brand primary) | `#208AEF` |
| Body text | `#60646C` | `#B0B4BA` |
| Dot active | `#208AEF` | `#208AEF` |
| Dot inactive | `#E0E1E6` | `#2E3135` |
| Skip button | `#60646C` | `#B0B4BA` |
| CTA button | `#208AEF` fill, white text | `#208AEF` fill, white text |
