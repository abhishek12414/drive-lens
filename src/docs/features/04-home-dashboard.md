# 04 — Home Dashboard

> **Screen Reference:** `featureScreens/4.jpeg`
> **Route:** `(main)/index` — the Home tab
> **Priority:** P0 — Primary screen after login; the core experience

---

## 1. Purpose

The Home Dashboard is the **main screen** of Drive Lens. It displays a real-time, scrollable feed of driver-broadcasted alerts within proximity. Alerts stream in via a Firestore `onSnapshot` listener, with each card showing the alert type, message, sender, relative timestamp, and distance from the user. This is the first screen every authenticated user sees.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| HD-1 | As a driver, I want to see a live feed of alerts from drivers near me | FlatList renders alert cards from Firestore `onSnapshot` subscription, ordered by `createdAt DESC` |
| HD-2 | As a driver, I want to identify alert types at a glance | Each card has a colored Chip with icon + label matching the alert type |
| HD-3 | As a driver, I want to know how far away each alert is | Distance calculated via Haversine formula from user GPS to alert location, displayed as "~X.Xkm away" or "~Xm away" |
| HD-4 | As a driver, I want to know how recent each alert is | Relative timestamp displayed: "Just now", "5m ago", "2h ago", "3d ago" |
| HD-5 | As a driver, I want to pull-to-refresh the feed | `RefreshControl` triggers a visual refresh (re-subscribe / visual indicator) |
| HD-6 | As a driver, I want to see a helpful message when there are no alerts | Empty state shows broadcast-off icon, title, and explanatory subtitle |
| HD-7 | As a driver, I want a smooth loading experience | 4 skeleton cards with pulsing animation shown during initial data load |
| HD-8 | As a driver, I want to access notifications | Notification bell icon in AppBar (right side), tappable |

---

## 3. UI Layout

```
┌─────────────────────────────────┐
│  (SafeAreaView, edges=["top"])  │
│                                 │
│  ┌─ Appbar.Header ────────────┐ │
│  │  "Drive Lens"          🔔  │ │  ← title: primary color, bold 700, fontSize 22
│  └────────────────────────────┘ │     bell-outline icon, onSurface color
│                                 │
│  ┌─ FlatList ─────────────────┐ │
│  │                             │ │
│  │  ┌─ Alert Card ───────────┐ │ │  ← Paper Card, mode="elevated", borderRadius 16
│  │  │ [🚗 Traffic]    5m ago │ │ │  ← Chip (icon + colored bg 20% opacity) │ bodySmall timestamp
│  │  │                        │ │ │
│  │  │ Heavy traffic on       │ │ │  ← bodyLarge, onSurface color
│  │  │ Mombasa Road near…     │ │ │
│  │  │                        │ │ │
│  │  │ John M.    ~2.3km away │ │ │  ← bodySmall, onSurfaceVariant │ bodySmall distance
│  │  └────────────────────────┘ │ │
│  │                             │ │
│  │  ┌─ Alert Card ───────────┐ │ │
│  │  │ [⚠ Road Hazard] 1h ago│ │ │
│  │  │                        │ │ │
│  │  │ Pothole on Ngong Rd…   │ │ │
│  │  │                        │ │ │
│  │  │ Sarah K.   ~4.1km away │ │ │
│  │  └────────────────────────┘ │ │
│  │                             │ │
│  │  ┌─ Alert Card ───────────┐ │ │
│  │  │ [🛡 Police]    2h ago  │ │ │
│  │  │                        │ │ │
│  │  │ Speed trap at Uhuru…   │ │ │
│  │  │                        │ │ │
│  │  │ Anonymous    ~800m away│ │ │
│  │  └────────────────────────┘ │ │
│  │         ...more cards       │ │
│  └─────────────────────────────┘ │
│                                 │
│  ┌─ Bottom Tab Bar ───────────┐ │
│  │ Home  Nearby  Broadcast  … │ │
│  └────────────────────────────┘ │
└─────────────────────────────────┘
```

---

## 4. AppBar Specification

| Property | Value |
|----------|-------|
| Component | `Appbar.Header` |
| Background | `theme.colors.background` (transparent feel) |
| Elevated | `false` (no shadow) |
| Title | "Drive Lens" via `Appbar.Content` |
| Title style | `fontWeight: "700"`, `fontSize: 22`, `color: theme.colors.primary` (#208AEF) |
| Right action | `Appbar.Action` with `icon="bell-outline"`, `iconColor: theme.colors.onSurface` |
| Right action onPress | Currently no-op (`() => {}`); future: navigate to notifications screen |

---

## 5. Alert Card Specification

### Card Container

| Property | Value |
|----------|-------|
| Component | `<Card mode="elevated">` |
| Background | `theme.colors.surface` |
| Border radius | 16 |
| Bottom margin | 12 |
| Content gap | 10 (between header, message, footer rows) |

### Card Header Row (flexDirection: "row", spaceBetween)

| Left: Alert Type Chip | Right: Relative Timestamp |
|------------------------|---------------------------|
| `<Chip>` with `icon={config.icon}` | `<Text variant="bodySmall">` |
| Background: `{alertColor}20` (color at 20% opacity) | Color: `onSurfaceVariant` |
| Text color: `{alertColor}` (full opacity) | Example: "Just now", "5m ago" |
| `compact` prop, height 28 | |
| Text: `fontSize: 12, fontWeight: "600"` | |

### Card Body

| Property | Value |
|----------|-------|
| Component | `<Text variant="bodyLarge">` |
| Color | `theme.colors.onSurface` |
| Content | `item.message` — the alert text (max 280 characters from Firestore rules) |

### Card Footer Row (flexDirection: "row", spaceBetween)

| Left: Sender Name | Right: Distance |
|--------------------|--------------------|
| `<Text variant="bodySmall">` | `<Text variant="bodySmall">` |
| Color: `onSurfaceVariant` | Color: `onSurfaceVariant` |
| Content: `item.userDisplayName \|\| "Anonymous Driver"` | Content: `~{formatDistance(km)}` |
| | Only shown if both `item.location` AND `userLocation` are available |

---

## 6. Alert Types & Visual Config

| Type | Enum Value | Icon | Color | Chip Background |
|------|-----------|------|-------|-----------------|
| Traffic | `traffic` | `car-clock` | `#F59E0B` (Amber) | `#F59E0B20` |
| Road Hazard | `road_hazard` | `alert-octagon` | `#EF4444` (Red) | `#EF444420` |
| Police | `police` | `shield-alert` | `#3B82F6` (Blue) | `#3B82F620` |
| Accident | `accident` | `car-emergency` | `#DC2626` (Deep Red) | `#DC262620` |
| General | `general` | `information` | `#6B7280` (Gray) | `#6B728020` |

Config source: `constants/alertTypes.ts` — `ALERT_TYPE_CONFIG` record.

---

## 7. Data Source & Real-Time Listener

### Firestore Query

```typescript
const q = query(
  collection(db, "alerts"),
  orderBy("createdAt", "desc"),
  limit(50)
);
```

### onSnapshot Subscription

```
Component mounts
  → Set loading = true
  → Subscribe to onSnapshot(q, onNext, onError)
  → onNext callback:
      → Map snapshot.docs to AlertData[]
      → Convert createdAt Firestore Timestamp to JS Date via .toDate()
      → Fallback: if createdAt is null, use new Date()
      → setAlerts(items)
      → setLoading(false)
  → onError callback:
      → setLoading(false)
      → (Errors are silently caught; feed shows empty state or stale data)
  → Component unmounts → unsubscribe()
```

### AlertData Interface

```typescript
interface AlertData {
  id: string;
  userId: string;
  userDisplayName: string;
  message: string;
  type: AlertType;  // "traffic" | "road_hazard" | "police" | "accident" | "general"
  location: GeoLocation;  // { latitude: number, longitude: number }
  radius: number;  // 5 | 10 | 15 | 20
  createdAt: Date;
  expiresAt?: Date;
}
```

---

## 8. Time Ago Function

The `getTimeAgo` function is defined inline in the component and converts a `Date` to a human-readable relative string:

| Elapsed Time | Output |
|--------------|--------|
| < 60 seconds | "Just now" |
| 1–59 minutes | "{n}m ago" (e.g., "5m ago") |
| 1–23 hours | "{n}h ago" (e.g., "2h ago") |
| ≥ 24 hours | "{n}d ago" (e.g., "3d ago") |

**Implementation detail**: Uses `Math.floor()` throughout, so 59.9 minutes → "59m ago", not "1h ago".

---

## 9. Distance Calculation

Distance between the user and each alert is calculated using the **Haversine formula** from `helpers/geo.ts`:

### `getDistanceKm(a: GeoLocation, b: GeoLocation): number`

- Converts lat/lon to radians
- Applies Haversine great-circle formula
- Returns distance in kilometers
- Earth radius constant: `6371` km

### `formatDistance(km: number): string`

| Distance | Output |
|----------|--------|
| < 1 km | `"{n}m away"` (e.g., "800m away") — rounds to nearest meter |
| ≥ 1 km | `"{n.n}km away"` (e.g., "2.3km away") — 1 decimal place |

### Display Logic

- Distance is only shown if **both** `item.location` and `userLocation` (from `LocationContext`) are non-null.
- If the user's location is unavailable, the distance text is simply omitted — no error or placeholder.
- The `~` prefix indicates the distance is approximate.

---

## 10. Loading State

When `loading === true` and `alerts` array is empty, the `ListEmptyComponent` renders the `SkeletonCard` component:

### SkeletonCard Component (`components/SkeletonCard.tsx`)

| Property | Value |
|----------|-------|
| Count | 4 cards rendered during loading |
| Card background | `theme.colors.surfaceVariant` |
| Pill shapes | `theme.colors.outline` |
| Border radius | 16 (matches real cards) |
| Animation | Reanimated `withRepeat(withTiming(1, { duration: 800 }), -1, true)` — opacity pulses 0.3 → 1.0 |
| Layout | Mimics real card: chip placeholder (80×24), time placeholder (50×14), two text lines (90%/60% width), name (100×12), distance (70×12) |
| Container | gap 12, paddingHorizontal 16, paddingTop 8 |

---

## 11. Empty State

When `loading === false` and `alerts` array is empty, the empty state renders:

```
┌─────────────────────────────────┐
│                                 │
│                                 │
│                                 │
│         📡 (broadcast-off)      │  ← IconButton, size 64, onSurfaceVariant color
│                                 │
│       No alerts nearby          │  ← titleMedium, onSurfaceVariant
│                                 │
│  When drivers broadcast alerts  │  ← bodyMedium, onSurfaceVariant
│  in your area, they'll show     │     textAlign center, marginTop 4
│  up here                        │     paddingHorizontal 32
│                                 │
│                                 │
└─────────────────────────────────┘
```

- Vertically centered (`flex: 1, justifyContent: "center", alignItems: "center"`)
- Gap between elements: 4

---

## 12. Pull-to-Refresh

| Property | Value |
|----------|-------|
| Component | `<RefreshControl>` on the `FlatList` |
| `refreshing` state | `useState(false)` — local boolean |
| `onRefresh` callback | Sets `refreshing = true`, then `setTimeout(() => setRefreshing(false), 1000)` |
| Visual behavior | Native pull-down spinner appears; 1-second display before hiding |
| Data behavior | **No explicit re-query** — the `onSnapshot` listener is already real-time and auto-pushes new data. The refresh gesture is a psychological affordance. |

---

## 13. Interaction Micro-Details

| Interaction | Behavior |
|-------------|----------|
| **App first loads (authenticated)** | 4 skeleton cards pulse while Firestore listener initializes |
| **First snapshot arrives** | Skeleton cards replaced with real alert cards (no crossfade — instant swap) |
| **New alert arrives in real-time** | FlatList re-renders; new card appears at top (newest first) |
| **Pull-to-refresh gesture** | Spinner shows for 1 second; no data re-fetch needed (real-time listener handles it) |
| **Tapping bell icon** | Currently no-op; future: navigate to notifications screen |
| **Scrolling the feed** | Vertical scroll with `showsVerticalScrollIndicator={false}` |
| **Tapping an alert card** | Currently no action; future: expand to detail view or navigate to map location |
| **Feed has > 50 items** | Firestore query is `limit(50)` — only latest 50 alerts shown |
| **User switches to another tab and back** | Feed is still live — `onSnapshot` subscription persists across tab switches |

---

## 14. Error States

| Scenario | Behavior |
|----------|----------|
| **Firestore onSnapshot error** | `onError` callback fires → `setLoading(false)`. Feed shows empty state if no cached data. No error toast (silent failure). |
| **User has no GPS location** | Alert cards render normally but without distance text (graceful degradation). |
| **User is offline** | Firestore offline persistence may serve cached alerts. If no cache, empty state shows. |
| **Alert doc missing `createdAt`** | Fallback: `doc.data().createdAt?.toDate() ?? new Date()` — uses current time if field is null. |
| **Alert doc missing `userDisplayName`** | Fallback: "Anonymous Driver" (via `item.userDisplayName \|\| "Anonymous Driver"`). |
| **Unknown alert type (not in ALERT_TYPE_CONFIG)** | Fallback: icon `information`, color `#6B7280`, label "Alert". |

---

## 15. Accessibility

| Element | Label | Role |
|---------|-------|------|
| AppBar title | "Drive Lens" | `header` |
| Bell icon | "Notifications" | `button` |
| Alert card | Combined: "{type} alert: {message}" | `none` (default Card) |
| Alert type chip | "{type}" (e.g., "Traffic") | `none` |
| Sender name | "{displayName}" | `text` |
| Distance | "approximately {distance}" | `text` |
| Empty state icon | "No alerts nearby" | `image` |
| Pull-to-refresh | "Pull to refresh" (system default) | — |

---

## 16. Edge Cases

| Scenario | Behavior |
|----------|----------|
| User has no alerts in radius | Empty state with broadcast-off icon and guidance text |
| Firestore returns 0 documents | Same empty state as above |
| 50+ alerts exist | Only latest 50 shown (Firestore `limit(50)`) |
| Alert message is exactly 280 characters | Full text displayed; no truncation in card (text wraps) |
| Alert location is null | Distance text not shown; card still renders message and type |
| Two alerts arrive at the same millisecond | Both render; Firestore ordering is stable by document ID |
| User switches between light/dark mode | All colors update via `useTheme()` — no hardcoded colors in the component |
| Screen in dark mode | Background `#000000`, card surface `#121212`, text `#FFFFFF` / `#B0B4BA`, chips retain their alert-type colors with 20% opacity over dark surface |
| Very rapid alert stream | FlatList re-renders on each snapshot; `keyExtractor` uses `item.id` for stable keys |

---

## 17. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Skeleton card pulse | Opacity 0.3 → 1.0, repeating | 800ms per cycle | `linear` (Reanimated `withTiming`) |
| Pull-to-refresh spinner | Native platform spinner | 1000ms visible | — |
| New card appearing | Instant (FlatList default); no explicit enter animation | 0ms | — |
| Tab switch to Home | Instant (bottom tab default) | 0ms | — |

---

## 18. Style Constants

| Style | Value |
|-------|-------|
| List padding horizontal | 16 |
| List padding bottom | 16 |
| Card bottom margin | 12 |
| Card border radius | 16 |
| Card content gap | 10 |
| Chip height | 28 |
| Chip text fontSize | 12 |
| Chip text fontWeight | "600" |
| AppBar title fontSize | 22 |
| AppBar title fontWeight | "700" |
| Empty container paddingHorizontal | 32 |
| Empty subtext marginTop | 4 |

---

## 19. Design Tokens

| Token | Light | Dark |
|-------|-------|------|
| Background | `#FFFFFF` | `#000000` |
| AppBar background | `#FFFFFF` | `#000000` |
| AppBar title | `#208AEF` (brand primary) | `#208AEF` |
| Bell icon | `#000000` (`onSurface`) | `#FFFFFF` |
| Card surface | `#FFFFFF` | `#121212` |
| Card text (message) | `#000000` (`onSurface`) | `#FFFFFF` |
| Card secondary text | `#60646C` (`onSurfaceVariant`) | `#B0B4BA` |
| Chip — Traffic | `#F59E0B` text, `#F59E0B20` bg | Same (alert colors are constant) |
| Chip — Road Hazard | `#EF4444` text, `#EF444420` bg | Same |
| Chip — Police | `#3B82F6` text, `#3B82F620` bg | Same |
| Chip — Accident | `#DC2626` text, `#DC262620` bg | Same |
| Chip — General | `#6B7280` text, `#6B728020` bg | Same |
| Skeleton card bg | `#F0F0F3` (`surfaceVariant`) | `#212225` |
| Skeleton pills | `#E0E1E6` (`outline`) | `#2E3135` |
| Empty state icon/text | `#60646C` | `#B0B4BA` |

---

## 20. Analytics Events (future)

| Event | Payload |
|-------|---------|
| `home_screen_viewed` | — |
| `alert_card_tapped` | `{ alert_id, alert_type }` |
| `pull_to_refresh` | — |
| `notification_bell_tapped` | — |
| `empty_state_viewed` | — |
