# 08 — App Info (About Section)

> **Screen Reference:** `featureScreens/appInfo.jpeg`
> **Route:** Integrated within `(main)/profile` — "About" section card. Not a separate route in v1.0.
> **Priority:** P2 — Legal compliance and transparency
> **Source File:** `src/app/(main)/profile.tsx` (About section)

---

## 1. Purpose

The App Info section provides users with essential information about Drive Lens: current version, legal documents (Terms of Service, Privacy Policy), and credits. It lives inside the Profile screen's "About" section card, keeping all user-facing metadata in one easily discoverable location. Tapping legal links opens them in the device's in-app browser via `expo-web-browser`.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| AI-1 | As a driver, I want to know which version of Drive Lens I'm running | App name and version number are visible in the About section |
| AI-2 | As a driver, I want to read the Terms of Service | Tapping "Terms of Service" opens the TOS URL in an in-app browser |
| AI-3 | As a driver, I want to read the Privacy Policy | Tapping "Privacy Policy" opens the PP URL in an in-app browser |
| AI-4 | As a driver, I want to understand what data Drive Lens collects | Privacy Policy link is always accessible (no auth gate on the URL itself) |
| AI-5 | As a driver on a poor connection, I want graceful handling when links fail | expo-web-browser handles offline/errors natively; fallback Snackbar if URL is not configured |

---

## 3. UI Layout

The About section is the 4th card in the Profile screen's ScrollView:

```
┌──────────────────────────────────────┐
│  About                               │  ← titleSmall, fontWeight 600
│                                      │
│  ┌──────────────────────────────┐    │
│  │ ℹ️  Drive Lens               │    │  ← List.Item
│  │    Version 1.0.0             │    │    left: information-outline icon
│  │                              │    │    title: appName constant
│  │                              │    │    description: "Version 1.0.0"
│  └──────────────────────────────┘    │
│  ─────────────────────────────────   │  ← Divider
│  ┌──────────────────────────────┐    │
│  │ 📄 Terms of Service        > │    │  ← List.Item, tappable
│  │                              │    │    left: file-document-outline
│  │                              │    │    right: chevron-right
│  └──────────────────────────────┘    │
│  ─────────────────────────────────   │  ← Divider
│  ┌──────────────────────────────┐    │
│  │ 🛡️ Privacy Policy           > │    │  ← List.Item, tappable
│  │                              │    │    left: shield-check-outline
│  │                              │    │    right: chevron-right
│  └──────────────────────────────┘    │
│                                      │
└──────────────────────────────────────┘
  ← Entire card: surfaceVariant+"40", borderRadius 16, padding 16
```

### Future Expanded Layout (v1.1+)

```
┌──────────────────────────────────────┐
│  About                               │
│                                      │
│  ℹ️  Drive Lens                      │
│     Version 1.0.0                    │
│  ─────────────────────────────────   │
│  📄 Terms of Service            >    │
│  ─────────────────────────────────   │
│  🛡️ Privacy Policy               >    │
│  ─────────────────────────────────   │
│  📜 Open Source Licenses         >    │  ← NEW: opens licenses screen
│  ─────────────────────────────────   │
│  ⭐ Rate this App                >    │  ← NEW: deep link to store
│  ─────────────────────────────────   │
│  ✉️ Contact Support              >    │  ← NEW: mailto link
│                                      │
└──────────────────────────────────────┘
```

---

## 4. Component Structure

```
View.section (About card)
├── Text variant="titleSmall" ("About")
├── List.Item
│   ├── left: List.Icon icon="information-outline"
│   ├── title: appName ("Drive Lens")
│   └── description: "Version 1.0.0"
├── Divider
├── List.Item (Terms of Service)
│   ├── left: List.Icon icon="file-document-outline"
│   ├── title: "Terms of Service"
│   ├── right: List.Icon icon="chevron-right"
│   └── onPress: openTermsOfService()
├── Divider
└── List.Item (Privacy Policy)
    ├── left: List.Icon icon="shield-check-outline"
    ├── title: "Privacy Policy"
    ├── right: List.Icon icon="chevron-right"
    └── onPress: openPrivacyPolicy()
```

---

## 5. Content Specifications

### App Identity Row

| Property | Value |
|----------|-------|
| Icon | `information-outline` (Material Community Icons via Paper) |
| Icon position | `left` via `List.Icon` |
| Title | `appName` constant from `@/constants` → `"Drive Lens"` |
| Title style | Default `List.Item` title (bodyLarge, onSurface) |
| Description | `"Version 1.0.0"` — hardcoded in v1.0 |
| Tappable | `false` (no `onPress`) — purely informational |

**Future versioning:**
```typescript
import Constants from "expo-constants";
const version = Constants.expoConfig?.version ?? "1.0.0";
// description={`Version ${version}`}
```

### Terms of Service Row

| Property | Value |
|----------|-------|
| Icon (left) | `file-document-outline` |
| Title | `"Terms of Service"` |
| Icon (right) | `chevron-right` — indicates navigable/tappable |
| onPress | `handleOpenTerms()` |
| URL | `https://drivelens.app/terms` (placeholder — not yet configured) |

### Privacy Policy Row

| Property | Value |
|----------|-------|
| Icon (left) | `shield-check-outline` |
| Title | `"Privacy Policy"` |
| Icon (right) | `chevron-right` |
| onPress | `handleOpenPrivacy()` |
| URL | `https://drivelens.app/privacy` (placeholder — not yet configured) |

---

## 6. Link Opening Behaviour

### Using expo-web-browser

```typescript
import * as WebBrowser from "expo-web-browser";

const TERMS_URL = "https://drivelens.app/terms";
const PRIVACY_URL = "https://drivelens.app/privacy";

const handleOpenTerms = async () => {
  if (!TERMS_URL) {
    setSnackbar({ visible: true, message: "Coming soon" });
    return;
  }
  await WebBrowser.openBrowserAsync(TERMS_URL);
};

const handleOpenPrivacy = async () => {
  if (!PRIVACY_URL) {
    setSnackbar({ visible: true, message: "Coming soon" });
    return;
  }
  await WebBrowser.openBrowserAsync(PRIVACY_URL);
};
```

### expo-web-browser Behaviour

| Scenario | Behaviour |
|----------|-----------|
| **URL loads successfully** | In-app browser (Chrome Custom Tab on Android, SFSafariViewController on iOS) opens over the app. User taps "X" or "Done" to return |
| **Device offline** | Browser shows native offline error page. User can close and return to app |
| **URL returns 404/500** | Browser shows the error page from the server. App is unaffected |
| **URL not yet configured** | Guard in handler → Snackbar: "Coming soon" (see code above) |
| **Browser dismissed** | `openBrowserAsync` promise resolves → no action needed. App resumes |

---

## 7. Interaction Micro-Details

| Interaction | Behaviour |
|-------------|-----------|
| **Tapping app version row** | No response — not tappable (no `onPress`). No ripple effect |
| **Tapping Terms of Service** | Ripple effect (Paper default) → opens in-app browser. No loading indicator on the list item itself |
| **Tapping Privacy Policy** | Same as Terms |
| **Long-pressing a list item** | No special behaviour (Paper default — same as tap) |
| **Rapid double-tap on link** | `expo-web-browser` handles this gracefully — only one browser instance opens |
| **Scrolling past About section** | Standard ScrollView physics. Section card has no special scroll behaviour |

---

## 8. Edge Cases

| Scenario | Behaviour |
|----------|-----------|
| **URLs not configured** | `onPress` handlers currently set to `() => {}` (no-op). Future: guard with URL check → Snackbar "Coming soon" |
| **App version reads incorrectly** | v1.0 uses hardcoded `"Version 1.0.0"`. Future: read from `expo-constants` |
| **User on very old Android without Chrome** | `expo-web-browser` falls back to system browser (opens externally) |
| **User on iOS with restricted Safari** | In-app browser may not open. Very rare — expo handles gracefully |
| **Very long app name** | `appName` is `"Drive Lens"` — short. If changed, `List.Item` title wraps naturally |
| **RTL layout (future)** | List.Item handles RTL automatically — chevron flips direction |
| **Dark mode** | All colours from theme. Icons inherit `onSurfaceVariant`. Dividers use `outline` color |
| **Multiple taps while browser is open** | Browser is already open — system prevents duplicate. Promise from first call is still pending |

---

## 9. Accessibility

| Element | `accessibilityLabel` | `accessibilityRole` | Notes |
|---------|---------------------|---------------------|-------|
| App version item | `"Drive Lens, Version 1.0.0"` | `text` | Non-interactive — no button/link role |
| Terms of Service item | `"Terms of Service, opens in browser"` | `link` | Chevron is decorative — not separately focusable |
| Privacy Policy item | `"Privacy Policy, opens in browser"` | `link` | Same as Terms |
| information-outline icon | Decorative — hidden from screen reader | `none` | Parent List.Item provides context |
| chevron-right icons | Decorative — hidden from screen reader | `none` | Indicates tappable; redundant with `link` role |
| Dividers | Hidden from screen reader | `none` | Visual separator only |

### Screen Reader Announcement

When a user focuses on "Terms of Service", the screen reader should announce: _"Terms of Service, opens in browser, link"_. This is achieved via the `accessibilityLabel` and `accessibilityRole` on the `List.Item`.

---

## 10. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| List.Item tap | Ripple effect (Paper default, MD3) | 200ms | — |
| Browser open | Native slide-up (Chrome Custom Tab / SFSafariVC) | ~300ms | Platform spring |
| Browser close | Native slide-down | ~300ms | Platform spring |
| Snackbar ("Coming soon") | Slide up from bottom | 250ms | `easeOut` |

---

## 11. Design Tokens

| Token | Light Theme | Dark Theme |
|-------|-------------|------------|
| Section card background | `#F0F0F3` at 25% opacity | `#212225` at 25% opacity |
| Section card border radius | `16` | `16` |
| Section title | `#000000` (onSurface) | `#FFFFFF` (onSurface) |
| List.Item title | `#000000` (onSurface) | `#FFFFFF` (onSurface) |
| List.Item description | `#60646C` (onSurfaceVariant) | `#B0B4BA` (onSurfaceVariant) |
| Icon colour (left) | `#60646C` (onSurfaceVariant) | `#B0B4BA` (onSurfaceVariant) |
| Icon colour (right/chevron) | `#60646C` (onSurfaceVariant) | `#B0B4BA` (onSurfaceVariant) |
| Divider | `#E0E1E6` (outline) | `#2E3135` (outline) |
| Ripple | Primary at 12% opacity (Paper default) | Primary at 12% opacity |

---

## 12. Future Items (v1.1+)

| Item | Icon | Action | Priority |
|------|------|--------|----------|
| **Open Source Licenses** | `code-tags` | Navigate to a new screen listing all OSS dependencies and their licenses | P3 |
| **Rate this App** | `star-outline` | Deep link: `market://details?id=com.drivelens.app` (Android) / `itms-apps://itunes.apple.com/app/id{APP_ID}` (iOS) | P3 |
| **Contact Support** | `email-outline` | `Linking.openURL("mailto:support@drivelens.app?subject=Drive%20Lens%20Support")` | P2 |
| **Share Drive Lens** | `share-variant` | Native share sheet with app store link | P3 |
| **Check for Updates** | `update` | Compare `Constants.expoConfig.version` against a remote config value. Show badge if update available | P3 |

### Separate About Screen (future consideration)

If the About section grows beyond 5-6 items, extract it into a dedicated screen:
- Route: `(main)/about` or modal
- Navigation: List.Item "About" on Profile screen with chevron → navigates to About screen
- This keeps the Profile screen focused on user settings and the About screen focused on app metadata

---

## 13. Implementation Notes

| Aspect | Detail |
|--------|--------|
| **Current state** | About section is implemented in `profile.tsx`. TOS and Privacy `onPress` handlers are empty `() => {}` |
| **Dependency needed** | `expo-web-browser` — `npx expo install expo-web-browser` |
| **URL constants** | Define in `src/constants/urls.ts` or similar: `export const TERMS_URL = "https://drivelens.app/terms"` |
| **Version source** | Hardcoded `"Version 1.0.0"` — migrate to `expo-constants` when versioning becomes critical |
| **No separate route** | About is a section within Profile, not a separate screen. No entry in navigation or tab bar |
| **appName import** | `import { appName } from "@/constants"` → `"Drive Lens"` |
