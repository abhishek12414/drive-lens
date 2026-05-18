# 05B — Map Filters & Search

> **Screen Reference:** `featureScreens/5-B.jpeg`
> **Route:** `(main)/map` (same screen as 05A, different UI state — filter/search active)
> **Priority:** P1 — Enables targeted discovery of nearby automotive resources

---

## 1. Purpose

The Map Filters & Search layer sits on top of the base Map screen (`05A`) and allows drivers to narrow down visible automotive resources by **category** (Gas, Mechanic, Car Wash, Parking) and by **free-text name search**. Drivers can also toggle between a MapView and a scrollable list of resource cards. All filtering happens **client-side** against the already-fetched `SAMPLE_RESOURCES` array — no Firestore re-query is triggered.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| MF-1 | As a driver, I want to filter resources by category so I only see what I need right now | Tapping a filter chip instantly hides/shows markers and list cards matching the selected type |
| MF-2 | As a driver, I want to search for a resource by name | Typing in the Searchbar filters resources whose name contains the query (case-insensitive) |
| MF-3 | As a driver, I want to combine a category filter with a name search | Selecting "Gas" + typing "Shell" shows only gas stations with "Shell" in the name |
| MF-4 | As a driver, I want to switch between map and list views | Tapping the AppBar action icon toggles between `MapView` and a scrollable list of `Card` components |
| MF-5 | As a driver, I want to see a helpful empty state when no results match | "No resources found nearby" with icon and helper text appears when zero results |
| MF-6 | As a driver, I want the "All" chip to reset my category filter | Tapping "All" clears any category filter and shows every resource type |
| MF-7 | As a driver, I want filter changes to feel instantaneous | No loading spinner on filter/search — results update on the same render cycle |

---

## 3. UI Layout

```
┌──────────────────────────────────┐
│  (SafeAreaView, edges=["top"])   │
│                                  │
│  ┌────────────────────────────┐  │
│  │ Nearby                  ☰ │  │  ← Appbar.Header: title "Nearby"
│  └────────────────────────────┘  │    Right action: list/map toggle icon
│                                  │
│  ┌────────────────────────────┐  │
│  │ 🔍 Search nearby...       │  │  ← Paper Searchbar, surfaceVariant bg
│  └────────────────────────────┘  │    borderRadius 12, elevation 0
│                                  │
│  ┌──────────────────────────┐    │
│  │ ◉ All │ ⛽ Gas │ 🔧 Mech │  │  ← Horizontal Chip row
│  │ 🚿 Wash │ 🅿️ Parking    │  │    Selected chip = Paper selected style
│  └──────────────────────────┘    │    gap: 8, paddingHorizontal: 16
│                                  │
│  ┌────────────────────────────┐  │
│  │                            │  │
│  │                            │  │
│  │                            │  │
│  │        MAP VIEW            │  │  ← react-native-maps MapView
│  │   (or LIST VIEW below)     │  │    showsUserLocation, 10km Circle
│  │                            │  │    filtered Markers only
│  │                            │  │
│  │                            │  │
│  └────────────────────────────┘  │
│                                  │
└──────────────────────────────────┘
```

### Map View State (default)

```
┌────────────────────────────────┐
│                                │
│        ⛽                      │
│              🔧                │
│                                │
│          📍 (user)             │  ← showsUserLocation blue dot
│     ╭─────────────╮           │  ← 10km radius circle
│     │              │           │     fillColor: rgba(32,138,239,0.08)
│     ╰─────────────╯           │     strokeColor: rgba(32,138,239,0.3)
│            🅿️                  │
│                                │
└────────────────────────────────┘
```

### List View State (toggled)

```
┌────────────────────────────────┐
│  ┌──────────────────────────┐  │
│  │ ⛽  Shell Westlands       │  │  ← Paper Card, mode="elevated"
│  │     1.2km away            │  │    Left: type icon in primary color
│  └──────────────────────────┘  │    Title: resource name
│  ┌──────────────────────────┐  │    Subtitle: distance string
│  │ 🔧 AutoFix Garage        │  │
│  │     800m away             │  │
│  └──────────────────────────┘  │
│  ┌──────────────────────────┐  │
│  │ 🅿️  CBD Parking          │  │
│  │     2.1km away            │  │
│  └──────────────────────────┘  │
│                                │
│         (scrollable)           │
└────────────────────────────────┘
```

### List Empty State

```
┌────────────────────────────────┐
│                                │
│                                │
│         🔍 (map-search)       │  ← IconButton, size 48
│                                │     iconColor: onSurfaceVariant
│    No resources found nearby   │  ← bodyLarge, onSurfaceVariant
│                                │
│  Try expanding your search     │  ← bodySmall, onSurfaceVariant
│  or check back later           │     textAlign center
│                                │
│                                │
└────────────────────────────────┘
```

---

## 4. Component Specifications

### AppBar

| Property | Value |
|----------|-------|
| Component | `Appbar.Header` |
| Title | `"Nearby"` |
| Title style | `fontWeight: "700"` |
| Background | `theme.colors.background` |
| Elevated | `false` (flat, no shadow) |
| Right action icon | `showList ? "map" : "format-list-bulleted"` |
| Right action color | `theme.colors.onSurface` |
| Right action press | Toggles `showList` boolean state |

### Searchbar

| Property | Value |
|----------|-------|
| Component | Paper `<Searchbar>` |
| Placeholder | `"Search nearby..."` |
| Background | `theme.colors.surfaceVariant` |
| Border radius | `12` |
| Elevation | `0` |
| Margins | `marginHorizontal: 16`, `marginBottom: 8` |
| Input color | `theme.colors.onSurface` |
| State variable | `searchQuery: string` |
| Debouncing | 300ms debounce on `onChangeText` (see Section 6) |

### Filter Chips

| Property | Value |
|----------|-------|
| Component | Paper `<Chip>` per type |
| Layout | Horizontal `View`, `flexDirection: "row"`, `gap: 8`, `paddingHorizontal: 16`, `paddingBottom: 8` |
| Compact | `true` |
| Border radius | `20` (per chip style) |
| Selected prop | `selected={selectedType === type.key}` — uses Paper's built-in selected styling |

**Chip definitions (from `RESOURCE_TYPES` constant):**

| Key | Label | Icon (MaterialCommunityIcons) |
|-----|-------|------|
| `all` | All | `layers` |
| `gas` | Gas | `gas-station` |
| `mechanic` | Mechanic | `wrench` |
| `wash` | Car Wash | `car-wash` |
| `parking` | Parking | `parking` |

### Resource Card (list view)

| Property | Value |
|----------|-------|
| Component | Paper `<Card>` |
| Mode | `"elevated"` |
| Background | `theme.colors.surface` |
| Border radius | `12` |
| Title | `resource.name` |
| Subtitle | `resource.distance` (e.g. `"1.2km away"`) |
| Left element | `<IconButton>` with type-specific icon, `iconColor: theme.colors.primary` |
| onPress | Sets `selectedResource` to the tapped resource |

---

## 5. Filter State Management

### State Variables

```
selectedType: ResourceType        — "all" | "gas" | "mechanic" | "wash" | "parking"
searchQuery: string               — free-text name search, default ""
showList: boolean                 — false = map view, true = list view
selectedResource: NearbyResource | null  — currently selected resource for detail card
```

### Filter Logic (single pass, client-side)

```
filteredResources = SAMPLE_RESOURCES.filter(resource => {
  const matchesType = selectedType === "all" || resource.type === selectedType;
  const matchesSearch = searchQuery === ""
    || resource.name.toLowerCase().includes(searchQuery.toLowerCase());
  return matchesType && matchesSearch;
});
```

**Key behaviors:**
- `selectedType` defaults to `"all"` — shows every resource.
- When a chip is tapped, `selectedType` updates → `filteredResources` recomputes → markers and list cards re-render on the same frame.
- Search and chip filters are **combined with AND logic**: a resource must match both the type filter and the name query.
- Clearing the Searchbar (tapping the X icon or deleting all text) resets `searchQuery` to `""`, which stops filtering by name.

---

## 6. Search Debouncing

To prevent excessive re-renders while the user types quickly:

```
const [searchInput, setSearchInput] = useState("");   // raw keystrokes
const [searchQuery, setSearchQuery] = useState("");   // debounced value used for filtering

useEffect(() => {
  const timer = setTimeout(() => setSearchQuery(searchInput), 300);
  return () => clearTimeout(timer);
}, [searchInput]);
```

- `onChangeText` on `<Searchbar>` writes to `searchInput`.
- After 300ms of no typing, `searchQuery` updates and `filteredResources` recomputes.
- The Searchbar's `value` prop binds to `searchInput` so the user sees instant keystroke feedback.
- 300ms was chosen as a balance between responsiveness and preventing janky mid-type filtering on large resource lists.

---

## 7. View Toggle Behavior

| State | AppBar icon | Content area |
|-------|-------------|--------------|
| `showList = false` (default) | `format-list-bulleted` | `MapView` with filtered markers |
| `showList = true` | `map` | Scrollable list of `Card` components |

**Transition details:**
- No animation between views — instant swap via conditional rendering.
- `selectedResource` is preserved across toggles. If a user selects a resource in list view and switches to map view, the bottom detail card appears over the map.
- `searchQuery` and `selectedType` persist across toggles — filters apply to both views identically.

---

## 8. Scroll Behavior (List Mode)

| Property | Value |
|----------|-------|
| Container | `View` with `flex: 1`, `paddingHorizontal: 16`, `gap: 8` |
| Scroll | Implicit via `FlatList` or manual `ScrollView` wrapping the card list |
| Bounce | Platform default (iOS bounce, Android overscroll glow) |
| Content inset | Bottom padding of `32` to clear bottom tab bar |
| Pull-to-refresh | Not applicable (data is client-side; no remote refetch on filter screen) |
| Keyboard dismiss | `keyboardDismissMode="on-drag"` — scrolling dismisses the Searchbar keyboard |

---

## 9. Interaction Micro-Details

| Interaction | Behavior |
|-------------|----------|
| **Tapping a filter chip** | `selectedType` updates instantly; markers/cards re-render. If the same chip is tapped again, no change (it stays selected; there is no "deselect to show none"). |
| **Tapping "All" chip** | Resets to showing all resource types. Acts as a "clear filter" shortcut. |
| **Typing in Searchbar** | Keystroke appears instantly; actual filtering debounces 300ms. Searchbar clear (X) icon appears as soon as query is non-empty. |
| **Tapping Searchbar X icon** | Clears `searchInput` and `searchQuery`; all resources for the selected type reappear. |
| **Tapping list toggle icon** | Swaps between map and list views. Icon updates to reflect the opposite view ("map" when in list, "format-list-bulleted" when on map). |
| **Tapping a card in list view** | Sets `selectedResource`; if user switches to map view, the detail bottom card shows. |
| **Tapping a marker on the map** | Sets `selectedResource`; detail bottom card slides in (see `05C-resource-detail.md`). |
| **Keyboard open while searching** | Searchbar focused, keyboard visible. Tapping a chip works without dismissing keyboard. Tapping the map or scrolling the list dismisses keyboard. |
| **Rotating device** | Map fills available space. List cards reflow. Filter chips may wrap to second line on narrow widths. |

---

## 10. Error States

| Scenario | Behavior |
|----------|----------|
| **Location permission denied** | Full-screen error state replaces map: `map-marker-off` icon (size 64, error color), "Location Access Required" title, "Please enable location permissions to see nearby resources" subtitle. No chips, no Searchbar. |
| **Location loading** | `loading` is true from `LocationContext`. Map shows default Nairobi region `{ lat: -1.2921, lng: 36.8219 }` while GPS resolves. |
| **No resources match filters** | List mode: empty state (map-search icon + message). Map mode: map shows with zero markers, user sees only the 10km circle and user dot. |
| **No resources in area at all** | Same empty state as above; no distinction from "filters too narrow" — helper text covers both. |

---

## 11. Edge Cases

| Scenario | Behavior |
|----------|----------|
| User types very fast (10+ chars/sec) | Debounce prevents intermediate re-renders; only the final stable query triggers filtering |
| User switches filter while search is active | Combined AND logic applies — e.g. searching "wash" with "Gas" chip selected returns nothing (correct behavior) |
| Resource list grows very large (100+ items) | `FlatList` with `keyExtractor` should be used instead of `.map()` to enable virtualized rendering; current implementation uses `.map()` — acceptable for MVP data sizes |
| User taps chip rapidly (spam-tapping) | Each tap replaces `selectedType` — last one wins. No race condition since it's synchronous state. |
| Dark mode toggle while on map screen | All chip, Searchbar, and card colors derive from `theme.colors.*` — theme switch is instant, no hardcoded colors |
| Screen in landscape orientation | Map stretches to fill; chip row may need `flexWrap: "wrap"` on very small landscape heights |
| Searchbar receives pasted text | Debounce still applies — 300ms after paste, filtering triggers |
| Resource has very long name | Card title truncates with ellipsis (Paper Card.Title default behavior: `numberOfLines={1}`) |
| `SAMPLE_RESOURCES` is empty (no data loaded yet) | Empty state shows immediately — same UI as "no matches" |

---

## 12. Accessibility

| Element | Label | Role | Notes |
|---------|-------|------|-------|
| Searchbar | `"Search nearby resources"` | `search` | Paper Searchbar provides built-in accessibility |
| Filter chip (each) | `"Filter by {label}"` | `button` | `selected` state announced by Paper Chip |
| Toggle view icon | `showList ? "Switch to map view" : "Switch to list view"` | `button` | Dynamic label based on current state |
| Resource card | `"{name}, {type}, {distance}"` | `button` | Readable summary for screen readers |
| Empty state icon | Decorative (no label) | `image` | `accessibilityElementsHidden={true}` |
| Empty state text | `"No resources found nearby. Try expanding your search or check back later."` | `text` | Combined as single accessible label |

---

## 13. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Chip selection state | Paper built-in: background color transition + checkmark icon fade | ~200ms | Material default |
| Map markers appear | Native `MapView` marker pop-in | Platform default | N/A |
| View toggle (map ↔ list) | None — instant conditional render swap | 0ms | N/A |
| Bottom detail card (when resource tapped) | See `05C-resource-detail.md` | — | — |
| Searchbar focus | Paper built-in: outline/underline color transition | ~150ms | Material default |
| List card press | Paper Card ripple effect on press | ~200ms | Material ripple |

---

## 14. Design Tokens

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| Background | `#FFFFFF` | `#000000` | Screen background, AppBar background |
| Surface | `#FFFFFF` | `#121212` | Card backgrounds |
| Surface Variant | `#F0F0F3` | `#212225` | Searchbar background |
| On Surface | `#000000` | `#FFFFFF` | AppBar title, card titles, Searchbar text |
| On Surface Variant | `#60646C` | `#B0B4BA` | Card subtitles, empty state text, Searchbar placeholder |
| Primary | `#208AEF` | `#208AEF` | Selected chip tint, resource icon color, 10km circle |
| Outline | `#E0E1E6` | `#2E3135` | Unselected chip borders |
| Error | `#DC3545` | `#DC3545` | Location error icon |

---

## 15. Data Dependencies

| Source | Data | Notes |
|--------|------|-------|
| `LocationContext` | `{ location, loading, error }` | GPS coordinates for map centering and "user location" dot |
| `RESOURCE_TYPES` constant | Chip definitions | Defined in `map.tsx` as a typed const array |
| `SAMPLE_RESOURCES` constant | Placeholder resource array | Currently empty `[]`; will be replaced with Firestore or Google Places data in future |
| `NearbyResource` interface | `{ id, name, type, latitude, longitude, rating?, distance? }` | Local interface in `map.tsx` |

---

## 16. Future Enhancements

| Enhancement | Description |
|-------------|-------------|
| Firestore/Google Places integration | Replace `SAMPLE_RESOURCES` with live data from a `resources` collection or Places API |
| Distance calculation | Compute distance from user GPS to each resource using Haversine formula in `helpers/geo.ts` |
| Sort by distance | List view sorts resources nearest-first |
| "Expand search" action | Button in empty state that increases the search radius beyond 10km |
| Map re-centering on filter | When filter changes, auto-fit map bounds to show all matching markers |
| Chip badge counts | Show number of resources per category as a badge on each chip |
