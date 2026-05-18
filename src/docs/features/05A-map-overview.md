# 05A — Map Overview (Nearby)

> **Screen Reference:** `featureScreens/5-A.jpeg`
> **Route:** `(main)/map` — the Nearby tab
> **Priority:** P0 — Core feature for discovering nearby automotive resources

---

## 1. Purpose

The Map screen shows a live map centered on the user's GPS location with a **10 km radius visualization** and markers for nearby automotive resources (gas stations, mechanics, car washes, parking). Users can toggle between map and list views, search by name, and filter by resource type. This is the second main tab in the app and serves the "discover resources nearby" half of Drive Lens's value proposition.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| MO-1 | As a driver, I want to see a map centered on my current location | MapView renders with `initialRegion` set to user's GPS coordinates; `showsUserLocation` enabled |
| MO-2 | As a driver, I want to see how far 10 km extends around me | A translucent circle with 10 km radius renders centered on my location |
| MO-3 | As a driver, I want to see nearby gas stations, mechanics, car washes, and parking | Resource markers render on the map with type-appropriate icons |
| MO-4 | As a driver, I want to filter resources by type | Filter chip row with "All", "Gas", "Mechanic", "Car Wash", "Parking" options |
| MO-5 | As a driver, I want to search for a specific resource by name | Searchbar at top filters markers and list items by name (case-insensitive) |
| MO-6 | As a driver, I want to toggle between map view and list view | AppBar action toggles between map icon and list icon |
| MO-7 | As a driver, I want to see a helpful error when location is unavailable | Full-screen error state with `map-marker-off` icon, title, and instructions |
| MO-8 | As a driver, I want to tap a marker to see resource details | Tapping a marker shows a bottom card with resource name, type, and distance |

---

## 3. UI Layout — Map View (Default)

```
┌─────────────────────────────────┐
│  (SafeAreaView, edges=["top"])  │
│                                 │
│  ┌─ Appbar.Header ────────────┐ │
│  │  "Nearby"              📋  │ │  ← title: bold 700 │ toggle icon (list ↔ map)
│  └────────────────────────────┘ │
│                                 │
│  ┌─ Searchbar ────────────────┐ │
│  │ 🔍 Search nearby...        │ │  ← borderRadius 12, surfaceVariant bg, no elevation
│  └────────────────────────────┘ │
│                                 │
│  [All] [Gas] [Mechanic] [Car…] │  ← Filter Chip row, horizontal, gap 8
│                                 │
│  ┌─ MapView ──────────────────┐ │
│  │                             │ │
│  │              ╱╲             │ │  ← Resource markers
│  │             ╱  ╲            │ │
│  │     ·  ·  ·  ●  ·  ·  ·   │ │  ← Blue dot = user location
│  │    ·                   ·    │ │  ← Translucent circle = 10km radius
│  │   ·    ⛽       🔧     ·   │ │  ← Gas station, mechanic markers
│  │    ·                   ·    │ │
│  │     ·  ·  ·  ·  ·  ·  ·   │ │
│  │              🅿              │ │  ← Parking marker
│  │                             │ │
│  │                     [📍]    │ │  ← My Location button (native)
│  └─────────────────────────────┘ │
│                                 │
│  ┌─ Selected Resource Card ───┐ │  ← Only visible when a marker is tapped
│  │  Shell Petrol Station      │ │     Position: absolute, bottom 16, left/right 16
│  │  gas • ~1.2km away    [✕]  │ │     borderRadius 16, elevated Card
│  └────────────────────────────┘ │
│                                 │
│  ┌─ Bottom Tab Bar ───────────┐ │
│  │ Home  Nearby  Broadcast  … │ │
│  └────────────────────────────┘ │
└─────────────────────────────────┘
```

---

## 4. UI Layout — List View

```
┌─────────────────────────────────┐
│  ┌─ Appbar.Header ────────────┐ │
│  │  "Nearby"              🗺   │ │  ← toggle icon switches to map icon
│  └────────────────────────────┘ │
│                                 │
│  ┌─ Searchbar ────────────────┐ │
│  │ 🔍 Search nearby...        │ │
│  └────────────────────────────┘ │
│                                 │
│  [All] [Gas] [Mechanic] [Car…] │
│                                 │
│  ┌─ Resource Card ────────────┐ │  ← Paper Card, mode="elevated", borderRadius 12
│  │  ⛽  Shell Petrol Station  │ │     Card.Title with left icon
│  │      ~1.2km away           │ │     subtitle = distance
│  └────────────────────────────┘ │
│  ┌─ Resource Card ────────────┐ │
│  │  🔧  Kamau Auto Repairs    │ │
│  │      ~3.5km away           │ │
│  └────────────────────────────┘ │
│  ┌─ Resource Card ────────────┐ │
│  │  🚿  Clean Ride Car Wash   │ │
│  │      ~5.8km away           │ │
│  └────────────────────────────┘ │
│                                 │
│  ── or, if no results: ──      │
│                                 │
│         🔍 (map-search)         │  ← IconButton, size 48, onSurfaceVariant
│    No resources found nearby    │  ← bodyLarge, onSurfaceVariant
│    Try expanding your search    │  ← bodySmall, onSurfaceVariant
│    or check back later          │
│                                 │
└─────────────────────────────────┘
```

---

## 5. AppBar Specification

| Property | Value |
|----------|-------|
| Component | `Appbar.Header` |
| Background | `theme.colors.background` |
| Elevated | `false` |
| Title | "Nearby" via `Appbar.Content` |
| Title style | `fontWeight: "700"` |
| Right action icon | `showList ? "map" : "format-list-bulleted"` |
| Right action onPress | Toggles `showList` boolean state |
| Right action iconColor | `theme.colors.onSurface` |

---

## 6. Searchbar Specification

| Property | Value |
|----------|-------|
| Component | Paper `<Searchbar>` |
| Placeholder | "Search nearby..." |
| Background | `theme.colors.surfaceVariant` |
| Input text color | `theme.colors.onSurface` |
| Border radius | 12 |
| Elevation | 0 |
| Margin horizontal | 16 |
| Margin bottom | 8 |
| Behavior | Filters `SAMPLE_RESOURCES` by `name.toLowerCase().includes(query.toLowerCase())` |

---

## 7. Filter Chip Row

| Property | Value |
|----------|-------|
| Layout | Horizontal `View` with `flexDirection: "row"`, `gap: 8`, `paddingHorizontal: 16`, `paddingBottom: 8` |
| Chip style | `borderRadius: 20`, `compact` |
| Selected state | Paper `<Chip selected={selectedType === key}>` — toggles visual state |

### Filter Options

| Key | Label | Icon | Behavior |
|-----|-------|------|----------|
| `all` | "All" | `layers` | Shows all resource types (default) |
| `gas` | "Gas" | `gas-station` | Filters to gas stations only |
| `mechanic` | "Mechanic" | `wrench` | Filters to mechanics only |
| `wash` | "Car Wash" | `car-wash` | Filters to car washes only |
| `parking` | "Parking" | `parking` | Filters to parking only |

**Filter logic**: Resources where `selectedType === "all" || resource.type === selectedType` AND name matches search query (if any).

---

## 8. MapView Specification

### Map Component

| Property | Value |
|----------|-------|
| Component | `<MapView>` from `react-native-maps` |
| Provider | `PROVIDER_DEFAULT` (Google Maps on Android, Apple Maps on iOS) |
| Ref | `mapRef = useRef<MapView>(null)` — for programmatic control |
| `initialRegion` | `{ latitude, longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }` |
| `showsUserLocation` | `true` — renders native blue dot for user's position |
| `showsMyLocationButton` | `true` — renders native "center on me" button |
| Style | `{ flex: 1 }` — fills remaining space below chips |

### Default Region / Fallback Coordinates

| Scenario | Latitude | Longitude | Notes |
|----------|----------|-----------|-------|
| Location available | `location.latitude` | `location.longitude` | From `LocationContext` |
| Location unavailable | `-1.2921` | `36.8219` | **Nairobi city center** — hardcoded default |

Both cases use `latitudeDelta: 0.05`, `longitudeDelta: 0.05` — approximately 5.5 km visible range from center to edge.

### 10 km Radius Circle

| Property | Value |
|----------|-------|
| Component | `<Circle>` from `react-native-maps` |
| Center | `{ latitude: location.latitude, longitude: location.longitude }` |
| Radius | `10000` (meters = 10 km) |
| Fill color | `rgba(32, 138, 239, 0.08)` — brand primary at 8% opacity |
| Stroke color | `rgba(32, 138, 239, 0.3)` — brand primary at 30% opacity |
| Stroke width | `1` |
| Visibility | Only rendered when `location` is non-null |

**Visual effect**: A subtle, barely-visible blue tinted area showing the user's broadcast/discovery range. The stroke provides a thin visible boundary.

### Resource Markers

| Property | Value |
|----------|-------|
| Component | `<Marker>` from `react-native-maps` |
| Coordinate | `{ latitude: resource.latitude, longitude: resource.longitude }` |
| Title | `resource.name` (shown in native callout on tap) |
| Description | `resource.type` (shown in native callout) |
| onPress | `setSelectedResource(resource)` — shows bottom detail card |

#### Marker Icons by Resource Type

| Resource Type | Icon | Color Intent |
|---------------|------|-------------|
| Gas Station | `gas-station` | Amber |
| Mechanic | `wrench` | Blue |
| Car Wash | `car-wash` | Cyan |
| Parking | `parking` | Green |

---

## 9. Selected Resource Bottom Card

When a user taps a marker, a floating card appears at the bottom of the map:

| Property | Value |
|----------|-------|
| Component | `<Card mode="elevated">` |
| Position | `absolute`, `bottom: 16`, `left: 16`, `right: 16` |
| Border radius | 16 |
| Background | `theme.colors.surface` |
| Title | `selectedResource.name` |
| Subtitle | `"{type} {distance ? '• {distance}' : ''}"` |
| Right action | Close icon (`<IconButton icon="close">`) to dismiss card |

**Dismissal**: Tapping the close icon sets `selectedResource = null`.

---

## 10. Location Error State

When `error` is truthy and `location` is null, the entire screen is replaced with:

```
┌─────────────────────────────────┐
│  (SafeAreaView, edges=["top"])  │
│                                 │
│                                 │
│                                 │
│      📍 (map-marker-off)        │  ← IconButton, size 64, error color
│                                 │
│   Location Access Required      │  ← titleMedium, onSurface color
│                                 │
│   Please enable location        │  ← bodyMedium, onSurfaceVariant
│   permissions to see nearby     │     textAlign center, paddingHorizontal 16
│   resources                     │
│                                 │
│                                 │
└─────────────────────────────────┘
```

| Element | Detail |
|---------|--------|
| Icon | `map-marker-off`, size 64, color `theme.colors.error` |
| Title | "Location Access Required" — `titleMedium`, `onSurface` |
| Subtitle | "Please enable location permissions to see nearby resources" — `bodyMedium`, `onSurfaceVariant` |
| Vertically centered | `flex: 1, justifyContent: "center", alignItems: "center"` |
| No AppBar | The error state replaces the entire screen including the AppBar |

**Trigger conditions**: `error !== null && location === null` — from `LocationContext`. This happens when the user denies location permission or the device cannot determine position.

---

## 11. List View Empty State

When in list view and `filteredResources.length === 0`:

| Element | Detail |
|---------|--------|
| Icon | `map-search`, size 48, `onSurfaceVariant` color |
| Title | "No resources found nearby" — `bodyLarge`, `onSurfaceVariant` |
| Subtitle | "Try expanding your search or check back later" — `bodySmall`, `onSurfaceVariant` |
| Vertically centered | `flex: 1, justifyContent: "center", alignItems: "center"` |

---

## 12. Marker Clustering

When many resource markers are close together at lower zoom levels, they overlap and become unreadable. The clustering strategy:

### Approach (future implementation)

| Aspect | Detail |
|--------|--------|
| Library | `react-native-map-clustering` (wraps `MapView`) or custom implementation |
| Trigger | When 2+ markers are within ~50px of each other at the current zoom level |
| Cluster visual | Circle with count number (e.g., "5") in brand primary color |
| Tap behavior | Tapping a cluster zooms the map to fit all clustered markers (`mapRef.current.fitToCoordinates(...)`) |
| De-cluster | As user zooms in, clusters break apart into individual markers |

### Current Implementation

No clustering is implemented yet. The `SAMPLE_RESOURCES` array is empty (placeholder). When populated from Firestore or Google Places API, clustering should be added to handle dense urban areas like Nairobi CBD.

### Recommended Thresholds

| Zoom Level | Cluster Radius | Expected Markers Visible |
|------------|---------------|-------------------------|
| City view (delta > 0.1) | 60px | Mostly clusters |
| Neighborhood view (delta 0.02–0.1) | 40px | Mix of clusters and individual |
| Street view (delta < 0.02) | 0px (no clustering) | All individual markers |

---

## 13. NearbyResource Interface

```typescript
interface NearbyResource {
  id: string;
  name: string;
  type: "gas" | "mechanic" | "wash" | "parking";
  latitude: number;
  longitude: number;
  rating?: number;
  distance?: string;
}
```

---

## 14. Interaction Micro-Details

| Interaction | Behavior |
|-------------|----------|
| **Screen loads with location granted** | Map renders centered on user's GPS; blue dot visible; 10 km radius circle drawn |
| **Screen loads with location denied** | Full-screen error state: "Location Access Required" |
| **Tapping toggle icon (list mode)** | Map view replaced with scrollable list of resource cards; icon changes to `map` |
| **Tapping toggle icon (map mode)** | List view replaced with MapView; icon changes to `format-list-bulleted` |
| **Typing in Searchbar** | Resources filter in real-time by name (case-insensitive `includes`) |
| **Tapping a filter chip** | `selectedType` updates; resources re-filter; previously selected chip deselects |
| **Tapping a map marker** | Native callout shows name + type; `selectedResource` set → bottom card appears |
| **Tapping close on bottom card** | `selectedResource` set to null → card disappears |
| **Tapping a list card** | `selectedResource` set to that resource (for potential detail navigation) |
| **Pinching to zoom map** | Standard map zoom; radius circle scales proportionally |
| **Tapping My Location button** | Map re-centers on user's current GPS position (native behavior) |
| **Switching between tabs** | Map state (region, zoom) is NOT persisted — resets to `initialRegion` on re-mount |

---

## 15. LocationContext Integration

The map screen consumes the `LocationContext` via `useLocation()`:

| Field | Type | Usage |
|-------|------|-------|
| `location` | `GeoLocation \| null` | Center point for map and radius circle |
| `loading` | `boolean` | Not currently used (could show spinner while acquiring GPS) |
| `error` | `string \| null` | Triggers error state when non-null and location is null |

### Location Updates

- `LocationContext` uses `Location.watchPositionAsync` with:
  - `accuracy: Location.Accuracy.Balanced`
  - `distanceInterval: 100` meters (update every 100m of movement)
  - `timeInterval: 30000` ms (update every 30 seconds minimum)
- Map does **not** auto-re-center when location updates — only `initialRegion` is set once. User can tap "My Location" button to re-center.

---

## 16. Edge Cases

| Scenario | Behavior |
|----------|----------|
| User denies location permission | Full-screen error state with `map-marker-off` icon; map never renders |
| User grants location later (returns from settings) | `LocationContext` re-requests on app foreground; map renders if granted |
| GPS is very inaccurate (e.g., indoors) | Blue dot may jump; radius circle re-centers on each update; no special handling |
| Location is unavailable but no error (loading) | Map uses Nairobi default coords (-1.2921, 36.8219); no radius circle (location is null) |
| No resources match search query | Map: markers disappear, only radius circle visible. List: empty state shown |
| Search query with special characters | `includes()` handles gracefully; no regex issues |
| Very long resource name | `Card.Title` truncates with ellipsis (Paper default) |
| User has no internet | Map tiles may fail to load (depends on cached tiles); markers from local data still render |
| Dark mode | Map uses default tile style (not dark-themed); AppBar, Searchbar, chips, and cards all use theme colors |
| Android vs iOS map provider | Android: Google Maps (default). iOS: Apple Maps (default via `PROVIDER_DEFAULT`). Circle and marker behavior is identical. |
| User moves 10+ km | `watchPositionAsync` updates location; radius circle follows. But `initialRegion` doesn't change — user must tap "My Location" to re-center. |

---

## 17. Accessibility

| Element | Label | Role |
|---------|-------|------|
| AppBar title | "Nearby" | `header` |
| Toggle view button | "Switch to list view" / "Switch to map view" | `button` |
| Searchbar | "Search nearby" | `search` |
| Filter chip | "{type}" (e.g., "Gas") | `button` |
| Map | "Map showing nearby resources" | `none` (MapView handles its own) |
| Resource marker | "{name}" | `button` (via marker callout) |
| Resource list card | "{name}, {distance}" | `button` |
| Bottom detail card | "{name}" | `none` |
| Close button on card | "Close" | `button` |
| Error state icon | "Location access required" | `image` |

---

## 18. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| View toggle (map ↔ list) | Instant swap (no crossfade) | 0ms | — |
| Filter chip selection | Paper built-in selected state transition | 150ms | default |
| Bottom card appear | Instant render (no slide-up) | 0ms | — |
| Map zoom / pan | Native MapView gestures | — | native inertia |
| Searchbar focus | Keyboard slide-up (native) | 250ms | native |
| Marker appear | Instant (no drop animation) | 0ms | — |

---

## 19. Style Constants

| Style | Value |
|-------|-------|
| Searchbar margin horizontal | 16 |
| Searchbar margin bottom | 8 |
| Searchbar border radius | 12 |
| Searchbar elevation | 0 |
| Chip row padding horizontal | 16 |
| Chip row padding bottom | 8 |
| Chip row gap | 8 |
| Filter chip border radius | 20 |
| List container padding horizontal | 16 |
| List container gap | 8 |
| Resource card border radius | 12 |
| Bottom card position | absolute, bottom 16, left 16, right 16 |
| Bottom card border radius | 16 |
| Error state subtitle padding horizontal | 16 |

---

## 20. Design Tokens

| Token | Light | Dark |
|-------|-------|------|
| Background | `#FFFFFF` | `#000000` |
| AppBar background | `#FFFFFF` | `#000000` |
| AppBar title | `#000000` (`onSurface`) | `#FFFFFF` |
| Toggle icon | `#000000` (`onSurface`) | `#FFFFFF` |
| Searchbar background | `#F0F0F3` (`surfaceVariant`) | `#212225` |
| Searchbar text | `#000000` (`onSurface`) | `#FFFFFF` |
| Searchbar placeholder | `#60646C` | `#B0B4BA` |
| Chip (selected) | Paper default selected style | Paper default |
| Chip (unselected) | Paper default outline style | Paper default |
| Radius circle fill | `rgba(32, 138, 239, 0.08)` | Same (renders on map tiles) |
| Radius circle stroke | `rgba(32, 138, 239, 0.3)` | Same |
| Card surface | `#FFFFFF` | `#121212` |
| Card text | `#000000` | `#FFFFFF` |
| Card subtitle | `#60646C` | `#B0B4BA` |
| Error icon | `#DC3545` (`error`) | `#DC3545` |
| Error title | `#000000` (`onSurface`) | `#FFFFFF` |
| Error subtitle | `#60646C` (`onSurfaceVariant`) | `#B0B4BA` |
| Empty state text | `#60646C` | `#B0B4BA` |
| Marker icon — Gas | Primary icon color | Primary |
| Resource list left icon | `#208AEF` (`primary`) | `#208AEF` |

---

## 21. Analytics Events (future)

| Event | Payload |
|-------|---------|
| `map_screen_viewed` | `{ view_mode: "map" \| "list" }` |
| `view_mode_toggled` | `{ from: "map" \| "list", to: "map" \| "list" }` |
| `resource_searched` | `{ query, result_count }` |
| `filter_chip_tapped` | `{ type: "all" \| "gas" \| "mechanic" \| "wash" \| "parking" }` |
| `marker_tapped` | `{ resource_id, resource_type }` |
| `resource_card_tapped` | `{ resource_id, resource_type }` |
| `location_error_viewed` | — |
