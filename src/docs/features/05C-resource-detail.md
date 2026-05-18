# 05C — Resource Detail Card

> **Screen Reference:** `featureScreens/5-C.jpeg`
> **Route:** `(main)/map` (same screen as 05A/05B, overlay bottom card state)
> **Priority:** P1 — Gives drivers actionable info about a selected resource

---

## 1. Purpose

When a driver taps a map marker or a resource card in list view, a **bottom detail card** overlays the map to show key information about the selected automotive resource. This is not a separate screen — it is a position-absolute `Card` component anchored to the bottom of the map view. It serves as a lightweight preview; future iterations will expand it with ratings, hours, phone, and navigation deep links.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| RD-1 | As a driver, I want to see details about a resource when I tap its marker | Bottom card appears showing resource name, type, and distance |
| RD-2 | As a driver, I want to dismiss the detail card easily | Tapping the X close button on the card dismisses it; tapping the map background also dismisses it |
| RD-3 | As a driver, I want the map to center on the selected resource | Map animates to center on the resource marker, offset slightly upward to account for the card |
| RD-4 | As a driver, I want to switch between resources without manually closing | Tapping a different marker replaces the card content with the new resource |
| RD-5 | As a driver, I want to select a resource from list view and see it on the map | Tapping a card in list view sets `selectedResource`, and if user toggles to map view, the detail card is visible |
| RD-6 | As a driver, I want the card to be readable on any screen size | Card uses responsive positioning (absolute bottom/left/right with 16px inset) |

---

## 3. UI Layout

### Map with Detail Card Active

```
┌──────────────────────────────────┐
│  ┌────────────────────────────┐  │
│  │ Nearby                  ☰ │  │  ← Appbar (unchanged)
│  └────────────────────────────┘  │
│  ┌────────────────────────────┐  │
│  │ 🔍 Search nearby...       │  │  ← Searchbar (unchanged)
│  └────────────────────────────┘  │
│  ┌──────────────────────────┐    │
│  │ ◉ All │ ⛽ Gas │ ...      │  │  ← Filter chips (unchanged)
│  └──────────────────────────┘    │
│                                  │
│  ┌────────────────────────────┐  │
│  │                            │  │
│  │         ⛽ (selected)      │  │  ← Selected marker, map centered
│  │            ↕               │  │     with vertical offset
│  │     📍 (user)              │  │
│  │                            │  │
│  │                            │  │
│  │  ┌──────────────────────┐  │  │
│  │  │ Shell Westlands    ✕ │  │  │  ← Bottom detail card
│  │  │ Gas Station • 1.2km  │  │  │     position: absolute
│  │  │ away                  │  │  │     bottom: 16, left: 16, right: 16
│  │  └──────────────────────┘  │  │
│  └────────────────────────────┘  │
│                                  │
└──────────────────────────────────┘
```

### Bottom Detail Card — Close-Up

```
┌────────────────────────────────────────┐
│                                        │
│  Shell Westlands                   ✕   │  ← Card.Title: title = resource name
│  Gas Station • 1.2km away             │     subtitle = "{Type} • {distance}"
│                                        │     right = IconButton "close"
│                                        │
└────────────────────────────────────────┘
  ↑ Paper Card, mode="elevated", borderRadius: 16
```

### Future Expansion Layout (v1.1+)

```
┌────────────────────────────────────────┐
│                                        │
│  Shell Westlands                   ✕   │  ← title
│  Gas Station • 1.2km away             │  ← subtitle
│                                        │
│  ★★★★☆  4.2 (38 reviews)             │  ← rating row (future)
│                                        │
│  📍 Westlands Rd, Nairobi             │  ← address (future)
│  🕐 Open · Closes 10 PM              │  ← hours (future)
│  📞 +254 712 345 678                  │  ← phone (future)
│                                        │
│  ┌─────────────────────────────────┐   │
│  │      🧭  Get Directions         │   │  ← deep link to Maps app (future)
│  └─────────────────────────────────┘   │
│                                        │
└────────────────────────────────────────┘
```

---

## 4. Component Specifications

### Bottom Card

| Property | Value |
|----------|-------|
| Component | Paper `<Card>` |
| Mode | `"elevated"` |
| Background | `theme.colors.surface` |
| Border radius | `16` |
| Position | `absolute` |
| Bottom | `16` |
| Left | `16` |
| Right | `16` |
| Elevation | Paper default for `elevated` mode (level 1 = 1dp shadow) |

### Card.Title

| Property | Value |
|----------|-------|
| Title | `selectedResource.name` (e.g. `"Shell Westlands"`) |
| Title variant | `titleMedium` (Paper Card.Title default) |
| Title numberOfLines | `1` (truncate with ellipsis if too long) |
| Subtitle | `"{TypeLabel} • {distance}"` or `"{TypeLabel}"` if no distance (e.g. `"Gas Station • 1.2km away"`) |
| Subtitle variant | `bodyMedium` (Paper Card.Title default) |
| Subtitle color | `theme.colors.onSurfaceVariant` |

### Close Button

| Property | Value |
|----------|-------|
| Component | `<IconButton>` placed as `right` prop of `Card.Title` |
| Icon | `"close"` |
| Size | Default (24) |
| Color | `theme.colors.onSurfaceVariant` |
| onPress | `setSelectedResource(null)` |
| Accessibility | `accessibilityLabel="Close resource details"` |

### Type Label Mapping

| `resource.type` | Display Label |
|-----------------|---------------|
| `gas` | `"Gas Station"` |
| `mechanic` | `"Mechanic"` |
| `wash` | `"Car Wash"` |
| `parking` | `"Parking"` |

---

## 5. Trigger Conditions

The bottom detail card renders **only when `selectedResource !== null`**:

| Trigger | Context | Effect |
|---------|---------|--------|
| Tap a map marker | Map view | `Marker.onPress` → `setSelectedResource(resource)` |
| Tap a card in list view | List view | `Card.onPress` → `setSelectedResource(resource)` |
| Tap close button on card | Map view (card visible) | `setSelectedResource(null)` → card disappears |
| Tap map background | Map view (card visible) | `MapView.onPress` → `setSelectedResource(null)` |
| Tap a different marker | Map view (card visible) | `setSelectedResource(newResource)` → card content swaps |

---

## 6. Resource Data Model

```typescript
interface NearbyResource {
  id: string;                                    // unique identifier
  name: string;                                  // display name ("Shell Westlands")
  type: "gas" | "mechanic" | "wash" | "parking"; // category key
  latitude: number;                              // GPS latitude
  longitude: number;                             // GPS longitude
  rating?: number;                               // 1.0–5.0 (future)
  distance?: string;                             // pre-formatted ("1.2km away")
  phone?: string;                                // contact number (future)
  hours?: string;                                // operating hours (future)
  address?: string;                              // street address (future)
}
```

**Notes:**
- `distance` is currently a pre-formatted string on the resource object. In future, it should be computed dynamically from the user's GPS position using Haversine formula (`helpers/geo.ts`).
- `rating`, `phone`, `hours`, and `address` are optional fields reserved for v1.1 expansion.
- `id` will map to a Firestore document ID or Google Places `place_id` when live data replaces placeholder data.

---

## 7. Map Behavior on Resource Selection

### Camera Animation

When `selectedResource` changes to a non-null value:

```typescript
mapRef.current?.animateToRegion(
  {
    latitude: selectedResource.latitude - 0.005,  // offset UP to account for bottom card
    longitude: selectedResource.longitude,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  },
  500  // animation duration in ms
);
```

**Offset rationale:** The bottom card covers approximately the lower 15–20% of the map area. Shifting the center latitude by `-0.005` (~500m at Nairobi's latitude) ensures the selected marker remains visible above the card.

### Zoom Level

- `latitudeDelta: 0.02` / `longitudeDelta: 0.02` provides a neighborhood-level zoom (~2km visible area) focused on the selected resource.
- If the user was already zoomed in closer, the animation zooms out slightly to this level.
- If the user was zoomed out further, it zooms in.

### Marker Highlight

- The selected marker uses the standard `react-native-maps` `<Marker>` — no custom selected marker style in v1.0.
- Future: selected marker could scale up or change color to distinguish from unselected markers.

---

## 8. Interaction Micro-Details

| Interaction | Behavior |
|-------------|----------|
| **Tapping a marker** | Card appears at bottom; map animates to center on marker with offset. If card was already showing a different resource, content swaps instantly — no close-then-open animation. |
| **Tapping the close (X) button** | `selectedResource` set to `null`; card disappears. Map does NOT re-center — it stays where it is. |
| **Tapping the map background** | Same as tapping close: `MapView.onPress` fires and sets `selectedResource` to `null`. This provides a natural "tap away to dismiss" pattern. |
| **Tapping another marker while card is open** | `selectedResource` updates to the new resource. Card title and subtitle update. Map re-animates to center on the new resource. No dismiss/re-show flicker — single state update. |
| **Tapping a card in list view** | `selectedResource` is set. The list stays visible. If user then toggles to map view, the card is visible over the map, centered on the resource. |
| **Swiping the card** | No swipe-to-dismiss in v1.0. The X button is the explicit close action. (Future: swipe-down to dismiss with `react-native-reanimated` gesture.) |
| **Scrolling/panning the map** | Card stays in position (it's `position: absolute`). The map scrolls underneath. Card does NOT dismiss on pan — only on explicit close or background tap. |
| **Pinch-to-zoom the map** | Card stays visible. Map zoom changes but card remains. |

---

## 9. Error States

| Scenario | Behavior |
|----------|----------|
| `selectedResource` is set but its marker is not visible on current map viewport | Card still shows. Map animates to bring the marker into view. |
| Resource data has no `distance` field | Subtitle shows only the type label: `"Gas Station"` (no bullet separator, no distance). |
| Resource name is extremely long (50+ chars) | Card.Title truncates with ellipsis at 1 line. Full name not shown — acceptable for v1.0. |
| `selectedResource` references a resource that was removed from `filteredResources` (filter changed) | Card remains visible with stale data. The marker disappears from the map. User must tap close or tap another marker. |

---

## 10. Edge Cases

| Scenario | Behavior |
|----------|----------|
| **Tapping marker then immediately switching to list view** | Card is not shown in list view (it only renders inside the map container). `selectedResource` is preserved in state. Switching back to map shows the card again. |
| **Very small screen (< 360px width)** | Card has `left: 16` + `right: 16` = 32px total horizontal margin. On a 320px screen, the card is 288px wide. Card.Title text may truncate earlier. Close button remains tappable (44px hit area via Paper IconButton). |
| **Very large screen / tablet** | Card stretches edge-to-edge with 16px margins. Acceptable for v1.0. Future: cap card width at `maxWidth: 400` and center it. |
| **Keyboard open (from Searchbar) when marker tapped** | Keyboard should dismiss when map is tapped (Searchbar loses focus). Card appears at `bottom: 16` from the bottom of the map container, not from the keyboard top. |
| **Multiple rapid marker taps** | Each tap updates `selectedResource` synchronously. Last tap wins. No animation queue — `animateToRegion` is called each time but `react-native-maps` handles interrupts gracefully by jumping to the latest target. |
| **Dark mode** | Card surface = `#121212`, text = `#FFFFFF`, subtitle = `#B0B4BA`. All from theme. |
| **User rotates device while card is open** | Card repositions via absolute layout. Map resizes. Card remains at bottom. |
| **Card occludes other markers** | Markers behind the card area are not tappable. User must scroll the map to reveal them, or dismiss the card first. |

---

## 11. Accessibility

| Element | Label | Role | Notes |
|---------|-------|------|-------|
| Bottom card container | `"{name}, {type}, {distance}"` | `none` | Card is a semantic group |
| Card title | `"{name}"` | `header` | Read as heading for screen readers |
| Card subtitle | `"{type} • {distance}"` | `text` | Additional context |
| Close button | `"Close resource details"` | `button` | Explicit accessibility label (icon-only buttons need labels) |
| Map markers | `"{name}"` | `button` | Read title on focus; `description` read as hint |

**Screen reader flow:**
1. User taps marker → VoiceOver/TalkBack announces: "{name}. {type}. {distance}."
2. Focus moves to the card.
3. Swiping right reaches the close button: "Close resource details. Button."

---

## 12. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Card appear | None in v1.0 — conditional render (instant). Future: slide up from bottom via `react-native-reanimated` `SlideInDown` | 0ms (v1.0) / 300ms (future) | — / `easeOut` |
| Card disappear | Instant unmount. Future: slide down with `SlideOutDown` | 0ms (v1.0) / 200ms (future) | — / `easeIn` |
| Card content swap (different resource) | Instant re-render — title/subtitle text changes | 0ms | N/A |
| Map camera move | `animateToRegion` native animation | 500ms | Platform default (ease-in-out) |
| Close button press | Paper IconButton ripple | ~200ms | Material ripple |

---

## 13. Design Tokens

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| Surface | `#FFFFFF` | `#121212` | Card background |
| On Surface | `#000000` | `#FFFFFF` | Card title text |
| On Surface Variant | `#60646C` | `#B0B4BA` | Card subtitle, close icon |
| Primary | `#208AEF` | `#208AEF` | (Future) "Get Directions" button |
| Elevation Level 1 | Paper default shadow | Paper default shadow | Card drop shadow |
| Error | `#DC3545` | `#DC3545` | (N/A on this card, but used on parent error state) |

---

## 14. Relationship to Other Screens

| Screen/Component | Relationship |
|------------------|-------------|
| `05A-map-overview.md` | Base map screen — detail card overlays it |
| `05B-map-filters-search.md` | Filter/search state determines which markers are visible and tappable |
| `LocationContext` | Provides user GPS for distance computation and map centering |
| `helpers/geo.ts` | Will contain Haversine distance function for computing `distance` field |

---

## 15. Future Enhancements

| Enhancement | Description | Priority |
|-------------|-------------|----------|
| Rating stars | Display `★★★★☆ 4.2 (N reviews)` row below subtitle | P2 |
| Operating hours | Show `"Open · Closes 10 PM"` or `"Closed · Opens 7 AM"` with color coding | P2 |
| Phone number | Tappable phone row with `Linking.openURL("tel:+254...")` | P2 |
| Address line | Street address below type/distance | P3 |
| "Get Directions" button | `Button mode="contained"`, deep links to Google Maps (`comgooglemaps://`) or Apple Maps (`maps://`) with destination coordinates | P1 |
| Swipe-to-dismiss | `PanGestureHandler` + `react-native-reanimated` for natural swipe-down close | P3 |
| Expandable card | Drag handle at top of card; dragging up expands to half-sheet with full details + reviews | P3 |
| Custom selected marker | Selected marker scales up or changes to primary color to distinguish from others | P3 |
