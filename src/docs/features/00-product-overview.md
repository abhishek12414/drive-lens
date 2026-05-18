# 00 — Product Overview: Drive Lens

> **Version:** 1.0.0
> **Last Updated:** 2026-05-18
> **Author:** Product Team

---

## 1. Vision & Purpose

**Drive Lens** is a proximity-based, real-time communication network for drivers operating on Kenyan roads. It enables drivers to share live road conditions, warnings, and automotive resource information with every other driver within a **10 km radius** of their current position.

### The Problem

Kenyan drivers lack a dedicated, real-time channel to:
- Warn each other about police checkpoints, accidents, road hazards, and traffic jams.
- Discover nearby automotive services (fuel stations, mechanics, car washes, parking).
- Communicate safety-critical information without relying on fragmented WhatsApp groups or outdated Google Maps data.

### The Solution

A mobile-first app that treats every driver's phone as a **node in a mesh-like broadcast network**. When a driver posts an alert, it propagates only to other authenticated drivers within the configured radius — keeping information hyper-local and immediately relevant.

---

## 2. Target Users

| Persona | Description | Primary Use Case |
|---------|-------------|------------------|
| **Daily Commuter** | Drives 20–60 km/day in Nairobi, Mombasa, or other Kenyan cities | Receives traffic and hazard alerts on their route |
| **Long-Distance Driver** | Matatu/bus/truck operators on intercity routes | Broadcasts and receives alerts along highways; finds fuel and mechanics |
| **Ride-Share / Boda-Boda** | Uber, Bolt, boda-boda riders | Needs real-time police/checkpoint info; finds parking |
| **Fleet Manager** (future) | Manages multiple vehicles | Monitors alerts for all vehicles in fleet |

---

## 3. Core Concept: The 10 km Radius

Every interaction in Drive Lens is anchored to the driver's current GPS position:

```
                    10 km
            ┌────────────────────┐
            │                    │
            │     ● Driver A     │
            │    ╱  broadcasts   │
            │   ╱    alert       │
            │  ●                 │
            │ Driver B           │
            │ (receives alert)   │
            │                    │
            │        ● Driver C  │
            │  (also receives)   │
            └────────────────────┘
                ● Driver D
            (outside radius — does NOT receive)
```

- **Broadcast radius** is configurable per-alert: 5 km, 10 km, 15 km, or 20 km.
- **Default radius** is set in user preferences (Profile → Preferences → Default Broadcast Radius).
- **Nearby resources** (fuel, mechanics, etc.) are always shown within the 10 km default.

---

## 4. Navigation Architecture

```
Root Layout (_layout.tsx)
├── (auth) — Stack Navigator (no tabs, no header)
│   ├── login
│   ├── signup
│   └── forgot-password
│
├── (main) — Bottom Tab Navigator (4 tabs)
│   ├── index (Home)        — Alert feed, real-time updates
│   ├── map (Nearby)        — MapView + list of resources
│   ├── broadcast           — Create and send alerts
│   └── profile             — User info, settings, feedback, app info
│
└── index.tsx — Redirect (→ auth if logged out, → main if logged in)
```

### Auth Gating

- `AuthGate` component in root layout listens to Firebase `onAuthStateChanged`.
- **Not logged in** → redirected to `(auth)/login`.
- **Logged in** → redirected to `(main)` (Home tab).
- Transition is instant; a full-screen spinner shows during the auth-state check.

---

## 5. Alert Types

Drive Lens supports **5 alert categories**, each with a distinct icon and color:

| Type | Icon | Color | When to Use |
|------|------|-------|-------------|
| **Traffic** | `car-clock` | Amber `#F59E0B` | Traffic jams, congestion, slow-moving traffic |
| **Road Hazard** | `alert-octagon` | Red `#EF4444` | Potholes, debris, flooding, fallen trees, construction |
| **Police / Checkpoint** | `shield-alert` | Blue `#3B82F6` | Speed traps, breathalyzers, document checks, roadblocks |
| **Accident** | `car-emergency` | Deep Red `#DC2626` | Collisions, vehicle breakdowns blocking road |
| **General Info** | `information` | Gray `#6B7280` | General driving tips, road closures, parking info, events |

---

## 6. Data Architecture (Firestore)

### Collections

```
firestore/
├── users/{userId}
│   ├── email: string
│   ├── displayName: string
│   ├── avatarUrl: string
│   ├── broadcastRadius: number (default: 10)
│   ├── pushToken: string
│   └── createdAt: Timestamp
│
├── alerts/{alertId}
│   ├── userId: string
│   ├── userDisplayName: string
│   ├── message: string (max 280 chars)
│   ├── type: "traffic" | "road_hazard" | "police" | "accident" | "general"
│   ├── location: { latitude: number, longitude: number }
│   ├── radius: number (5 | 10 | 15 | 20)
│   ├── createdAt: Timestamp
│   └── expiresAt?: Timestamp
│
└── feedback/{feedbackId}  (future — see 09-feedback-system.md)
    ├── userId: string
    ├── rating: number (1–5)
    ├── category: string
    ├── message: string
    ├── status: "new" | "reviewed" | "resolved"
    └── createdAt: Timestamp
```

### Security Rules Summary

- **Users**: Authenticated users can read any user doc; can only write their own.
- **Alerts**: Authenticated users can read all alerts; can only create/edit/delete their own; message must be ≤ 280 characters.
- **Feedback**: Authenticated users can create; only admins can update status.

### Indexes

| Collection | Fields | Purpose |
|------------|--------|---------|
| `alerts` | `createdAt DESC` | Home feed — latest alerts first |
| `alerts` | `type ASC, createdAt DESC` | Filter alerts by type |
| `alerts` | `userId ASC, createdAt DESC` | "My alerts" in profile (future) |

---

## 7. Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Expo SDK | 55 |
| UI | React Native | 0.83.6 |
| Language | TypeScript | 5.9 |
| Routing | expo-router | 55.x (file-based) |
| Design System | React Native Paper | 5.x (MD3) |
| Forms | Formik + Yup | 2.x / 1.x |
| Backend | Firebase | 12.x (Auth, Firestore, Storage) |
| Maps | react-native-maps | 1.27 |
| Location | expo-location | 55.x |
| Notifications | expo-notifications | 55.x |
| Animations | react-native-reanimated | 4.x |
| Storage | AsyncStorage | 3.x (settings persistence) |

---

## 8. Theming

The app supports **three appearance modes** (set in Profile → Appearance):

| Mode | Behavior |
|------|----------|
| **System default** | Follows device light/dark setting |
| **Light** | Always light, regardless of device |
| **Dark** | Always dark, regardless of device |

All screens use React Native Paper's `useTheme()` hook. Brand primary color is **`#208AEF`** (Drive Lens blue).

---

## 9. Screen Map (reference to detailed docs)

| Screen | Doc File | Screenshot |
|--------|----------|------------|
| Welcome / Onboarding | `01-welcome-onboarding.md` | `featureScreens/1.jpeg` |
| Login | `02-login.md` | `featureScreens/2.jpeg` |
| Sign Up | `03-signup.md` | `featureScreens/3.jpeg` |
| Home Dashboard | `04-home-dashboard.md` | `featureScreens/4.jpeg` |
| Map — Default View | `05A-map-overview.md` | `featureScreens/5-A.jpeg` |
| Map — Filters & Search | `05B-map-filters-search.md` | `featureScreens/5-B.jpeg` |
| Map — Resource Detail | `05C-resource-detail.md` | `featureScreens/5-C.jpeg` |
| Broadcast Alert | `06-broadcast-alert.md` | — |
| Profile & Settings | `07-profile-settings.md` | `featureScreens/6.jpeg` |
| App Info | `08-app-info.md` | `featureScreens/appInfo.jpeg` |
| Feedback System | `09-feedback-system.md` | `Requirement-3.jpeg` |
| Notifications | `10-notifications.md` | — |

---

## 10. Accessibility & Localization (future roadmap)

- **Accessibility**: All interactive elements must have accessible labels. Paper components provide this by default. Custom components must add `accessibilityLabel` and `accessibilityRole`.
- **Localization**: v1.0 is English-only. v2.0 will add Swahili (`sw`) support for the Kenyan market.
- **RTL**: Not required for v1.0 (English and Swahili are LTR).

---

## 11. Performance Targets

| Metric | Target |
|--------|--------|
| App launch → first interactive screen | < 2 seconds |
| Alert feed load (Firestore snapshot) | < 1 second |
| Broadcast send → confirmation | < 1.5 seconds |
| Map render with markers | < 2 seconds |
| Theme switch | Instant (no reload) |

---

## 12. Release Milestones

| Milestone | Features | Status |
|-----------|----------|--------|
| **v1.0 — MVP** | Auth, Home feed, Map, Broadcast, Profile, Notifications | In Progress |
| **v1.1** | Feedback system, admin dashboard, alert expiry | Planned |
| **v1.2** | Swahili localization, accessibility audit | Planned |
| **v2.0** | Fleet management, route-based alerts, driver-to-driver messaging | Planned |
