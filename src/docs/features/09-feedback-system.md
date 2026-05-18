# 09 — Feedback System

> **Screen Reference:** `Requirement-3.jpeg` — "Done — drivers can tap Send Feedback on their Profile page (star rating + category + message), and admins see all submissions at /admin/feedback with status tracking (new → reviewed → resolved) and summary stats."
> **Route:** Accessed from Profile screen via "Send Feedback" list item/button. Opens as a modal screen or navigates to `(main)/feedback`.
> **Priority:** P2 — User voice and quality improvement loop
> **Status:** Planned for v1.1

---

## 1. Purpose

The Feedback System provides a two-way communication channel between drivers and the Drive Lens team. Drivers can rate the app, categorise their feedback, and write a detailed message — all from within the Profile screen. On the backend, an admin dashboard allows the team to track, triage, and resolve feedback submissions with full status lifecycle management and aggregate statistics.

---

## 2. User Stories

### Driver-Facing

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| FB-1 | As a driver, I want to submit feedback about the app | A "Send Feedback" entry point is visible on the Profile screen |
| FB-2 | As a driver, I want to rate my experience (1-5 stars) | 5 tappable star icons; at least 1 star required |
| FB-3 | As a driver, I want to categorise my feedback | Choose from: Bug Report, Feature Request, General Feedback, Complaint |
| FB-4 | As a driver, I want to write a detailed message | Multiline text input, max 500 characters, with character counter |
| FB-5 | As a driver, I want confirmation that my feedback was sent | Snackbar: "Thank you for your feedback!" + navigate back to Profile |
| FB-6 | As a driver, I want the form to prevent accidental empty submissions | Submit button disabled until rating is selected AND message is non-empty |

### Admin-Facing (future — v1.1)

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| FB-7 | As an admin, I want to see all feedback submissions | List/table sorted by date, showing rating, category, status, and preview |
| FB-8 | As an admin, I want to track feedback status | Status badges: new (blue) → reviewed (amber) → resolved (green) |
| FB-9 | As an admin, I want to filter and sort feedback | Filter by status, category; sort by date or rating |
| FB-10 | As an admin, I want summary statistics | Total count, average rating, submissions-by-category breakdown |
| FB-11 | As an admin, I want to add internal notes to feedback | `adminNotes` field on feedback doc, only visible to admins |

---

## 3. UI Layout — Driver Feedback Screen

### Entry Point on Profile Screen

Add a "Send Feedback" item to the Profile screen, either:
- **Option A**: New section card between "About" and "Log Out"
- **Option B**: Additional List.Item inside the "About" section card

```
│   ┌──────────────────────────────┐   │
│   │  Feedback                    │   │  ← Section card (Option A)
│   │                              │   │
│   │  💬 Send Feedback          > │   │  ← List.Item
│   │     Help us improve Drive    │   │    left: message-draw icon
│   │     Lens                     │   │    right: chevron-right
│   │                              │   │    description: "Help us improve..."
│   └──────────────────────────────┘   │
```

### Feedback Form Screen / Modal

```
┌──────────────────────────────────────┐
│ ┌──────────────────────────────────┐ │
│ │  ←  Send Feedback                │ │  ← Appbar with back arrow
│ └──────────────────────────────────┘ │
│                                      │
│   How would you rate Drive Lens?     │  ← titleMedium, onSurface
│                                      │
│      ★  ★  ★  ☆  ☆                  │  ← 5 star icons, 3 selected
│                                      │    star = filled, star-outline = empty
│                                      │    color: #F59E0B (amber) when filled
│                                      │    color: onSurfaceVariant when empty
│                                      │
│   What's this about?                 │  ← titleMedium, onSurface
│                                      │
│   [🐛 Bug Report] [💡 Feature]      │  ← Chip row, wrapping allowed
│   [💬 General   ] [⚠️ Complaint]    │    selected chip = filled primary
│                                      │    unselected = outlined
│                                      │
│   ┌──────────────────────────────┐   │
│   │ Your message                 │   │  ← TextInput multiline, outlined
│   │                              │   │    max 500 chars
│   │ Tell us more about your      │   │
│   │ experience...                │   │
│   │                              │   │
│   │                              │   │
│   │                              │   │
│   │                              │   │
│   │                      47/500  │   │  ← Character counter, bodySmall
│   └──────────────────────────────┘   │    color: onSurfaceVariant
│                                      │    turns error color at 500
│                                      │
│   ┌──────────────────────────────┐   │
│   │       Submit Feedback        │   │  ← Button mode="contained"
│   └──────────────────────────────┘   │    full width, disabled until valid
│                                      │
└──────────────────────────────────────┘
```

---

## 4. Component Hierarchy

```
SafeAreaView
└── Appbar.Header
    ├── Appbar.BackAction (onPress: router.back())
    └── Appbar.Content (title="Send Feedback")
└── ScrollView (keyboardShouldPersistTaps="handled")
    ├── Text "How would you rate Drive Lens?" (titleMedium)
    ├── View.starRow (flexDirection=row, gap=8, justifyContent=center)
    │   ├── IconButton icon="star" / "star-outline" (×5)
    │   └── size=36, iconColor=amber when filled
    ├── Text "What's this about?" (titleMedium)
    ├── View.categoryRow (flexDirection=row, flexWrap=wrap, gap=8)
    │   ├── Chip "Bug Report" (icon=bug, selected=...)
    │   ├── Chip "Feature Request" (icon=lightbulb-outline, selected=...)
    │   ├── Chip "General Feedback" (icon=message-text-outline, selected=...)
    │   └── Chip "Complaint" (icon=alert-circle-outline, selected=...)
    ├── TextInput (multiline, mode=outlined, label="Your message")
    ├── Text "{count}/500" (bodySmall, alignSelf=flex-end)
    └── Button "Submit Feedback" (mode=contained, disabled=!isValid)
└── Snackbar
```

---

## 5. Field Specifications

### Star Rating

| Property | Value |
|----------|-------|
| Component | 5 × `IconButton` in a row |
| Icons | `star` (filled) / `star-outline` (unfilled) |
| Size | `36` (icon size, button hit area larger via Paper default padding) |
| Filled colour | `#F59E0B` (amber — matches Traffic alert colour) |
| Unfilled colour | `theme.colors.onSurfaceVariant` |
| Initial state | No stars selected (rating = 0) |
| Required | Yes — at least 1 star to submit |
| Tap behaviour | Tapping star N fills stars 1 through N. Tapping same star again deselects (sets to 0) |

### Category Chips

| Property | Value |
|----------|-------|
| Component | `Chip` components in a wrapping flex row |
| Options | `"Bug Report"`, `"Feature Request"`, `"General Feedback"`, `"Complaint"` |
| Icons | `bug`, `lightbulb-outline`, `message-text-outline`, `alert-circle-outline` |
| Selection | Single-select. Tapping a selected chip deselects it |
| Required | No — category is optional (defaults to `"general"` if not selected) |
| Selected style | `mode="flat"` with primary background |
| Unselected style | `mode="outlined"` |

### Message TextInput

| Property | Value |
|----------|-------|
| Label | `"Your message"` |
| Placeholder | `"Tell us more about your experience..."` |
| Mode | `outlined` |
| Multiline | `true` |
| Number of lines | `6` (minimum visible height) |
| Max length | `500` characters (enforced via `maxLength` prop) |
| Character counter | `"{count}/500"` below the input, right-aligned |
| Counter colour | `onSurfaceVariant` normally; `error` colour when count reaches 500 |
| Required | Yes — message must be non-empty (after trimming) to submit |
| Auto-capitalize | `sentences` |

### Submit Button

| Property | Value |
|----------|-------|
| Label | `"Submit Feedback"` |
| Mode | `contained` |
| Width | Full width |
| Disabled when | `rating === 0` OR `message.trim() === ""` |
| Loading state | Shows `ActivityIndicator` via Paper's `loading` prop during submission |

---

## 6. Form State Management

### Local State

| State | Type | Initial | Purpose |
|-------|------|---------|---------|
| `rating` | `number` | `0` | Selected star count (0-5) |
| `category` | `string \| null` | `null` | Selected category chip |
| `message` | `string` | `""` | Message text |
| `submitting` | `boolean` | `false` | Submission loading state |
| `snackbar` | `{ visible: boolean, message: string }` | `{ visible: false, message: "" }` | Feedback snackbar |

### Validation

```typescript
const isValid = rating > 0 && message.trim().length > 0;
```

No Formik/Yup needed here — the form is simple enough for direct state management. Rating + non-empty message are the only requirements.

---

## 7. Submission Flow

```
User taps "Submit Feedback"
  → Guard: if (!isValid || submitting) return
  → setSubmitting(true)
  → Map category to Firestore value:
      "Bug Report"       → "bug"
      "Feature Request"  → "feature"
      "General Feedback" → "general"
      "Complaint"        → "complaint"
      null (none selected) → "general"
  → addDoc(collection(db, "feedback"), {
      userId: user.uid,
      rating: rating,
      category: mappedCategory,
      message: message.trim(),
      status: "new",
      createdAt: serverTimestamp(),
    })
  → On success:
      → setSnackbar("Thank you for your feedback!")
      → Wait 1500ms (let user see the snackbar)
      → router.back() — navigate back to Profile
  → On failure:
      → setSnackbar("Failed to send feedback. Please try again.")
      → setSubmitting(false)
  → finally (success path already navigated):
      → setSubmitting(false)
```

---

## 8. Firestore Data Model

### Collection: `feedback/{feedbackId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `userId` | `string` | Yes | Firebase Auth UID of the submitting driver |
| `rating` | `number` (1-5) | Yes | Star rating |
| `category` | `string` | Yes | `"bug"` \| `"feature"` \| `"general"` \| `"complaint"` |
| `message` | `string` | Yes | Feedback text (max 500 chars) |
| `status` | `string` | Yes | `"new"` \| `"reviewed"` \| `"resolved"` |
| `createdAt` | `Timestamp` | Yes | Server timestamp at creation |
| `reviewedAt` | `Timestamp` | No | Set when admin marks as "reviewed" |
| `resolvedAt` | `Timestamp` | No | Set when admin marks as "resolved" |
| `adminNotes` | `string` | No | Internal admin notes (not visible to driver) |

### Example Document

```json
{
  "userId": "abc123def456",
  "rating": 4,
  "category": "feature",
  "message": "It would be great to see estimated arrival times for nearby alerts. Maybe show how long ago the alert was posted and approximate distance.",
  "status": "new",
  "createdAt": "2026-05-18T10:30:00Z",
  "reviewedAt": null,
  "resolvedAt": null,
  "adminNotes": null
}
```

### Firestore Indexes

| Fields | Purpose |
|--------|---------|
| `status ASC, createdAt DESC` | Admin dashboard: filter by status, sort by newest |
| `category ASC, createdAt DESC` | Admin dashboard: filter by category |
| `userId ASC, createdAt DESC` | Future: "My feedback" list for drivers |
| `rating ASC, createdAt DESC` | Admin: sort by rating to find low-rated feedback |

---

## 9. Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /feedback/{feedbackId} {
      // Any authenticated user can CREATE feedback
      allow create: if request.auth != null
                    && request.resource.data.userId == request.auth.uid
                    && request.resource.data.rating >= 1
                    && request.resource.data.rating <= 5
                    && request.resource.data.message.size() <= 500
                    && request.resource.data.status == "new";

      // Users can read their OWN feedback
      allow read: if request.auth != null
                  && resource.data.userId == request.auth.uid;

      // Admins can read ALL feedback and update status/notes
      allow read, update: if request.auth != null
                          && request.auth.token.admin == true;

      // No one can delete feedback
      allow delete: if false;
    }
  }
}
```

### Admin Identification

Admins are identified via Firebase custom claims:
```typescript
// Server-side (Firebase Admin SDK):
admin.auth().setCustomUserClaims(uid, { admin: true });
```

Alternative (v1.0 simplification): maintain an `admins` collection or hardcode admin UIDs in rules:
```
allow read, update: if request.auth.uid in ["admin-uid-1", "admin-uid-2"];
```

---

## 10. Interaction Micro-Details

| Interaction | Behaviour |
|-------------|-----------|
| **Tapping star 1-5** | Stars 1 through N fill with amber colour. Ripple on each IconButton. If tapping the currently selected star (e.g., tap star 3 when rating is 3), rating resets to 0 |
| **Tapping a category chip** | Selected chip fills with primary colour. Previously selected chip returns to outlined. Tapping the already-selected chip deselects it (category → null) |
| **Typing in message field** | Character counter updates in real-time. At 500 chars, counter turns error colour and `maxLength` prevents further input |
| **Tapping Submit when disabled** | No response — button is visually disabled (reduced opacity, no ripple) |
| **Tapping Submit when valid** | Button shows loading spinner. All inputs remain visible but become non-interactive |
| **Successful submission** | Snackbar slides up: "Thank you for your feedback!" → 1.5s delay → navigate back to Profile |
| **Failed submission** | Snackbar: "Failed to send feedback. Please try again." Inputs remain editable. User can retry |
| **Back arrow / swipe back** | Navigates back to Profile. If form has data, no confirmation dialog in v1.0 (future: "Discard feedback?" alert) |
| **Keyboard "Done" on message** | Dismisses keyboard (multiline TextInput — no submit on Return) |

---

## 11. Error States

| Condition | User Feedback | Technical Detail |
|-----------|---------------|------------------|
| Submission succeeds | Snackbar: "Thank you for your feedback!" (1.5s) → navigate back | `addDoc` resolves |
| Network error on submit | Snackbar: "Failed to send feedback. Please try again." | `addDoc` throws |
| Permission denied | Snackbar: "Failed to send feedback. Please try again." | Security rules reject — shouldn't happen for authenticated users |
| Offline submission | Firestore SDK queues write locally → user sees success. Syncs when online | Offline persistence |
| Rating not selected | Submit button stays disabled. No error message (visual cue is sufficient) | `isValid` check |
| Message empty | Submit button stays disabled | `isValid` check |
| Message is only whitespace | Submit button stays disabled (`message.trim().length > 0`) | Trim check |

---

## 12. Edge Cases

| Scenario | Behaviour |
|----------|-----------|
| **User submits feedback, then navigates back and tries again** | Form resets on mount (fresh state). User can submit multiple feedback entries |
| **User submits while offline** | Firestore offline cache accepts the write. Syncs when connectivity returns. Snackbar shows success |
| **Extremely rapid submit taps** | `submitting` flag prevents duplicate writes |
| **Message with only emojis** | Valid — emojis count toward 500 char limit. Stored as-is in Firestore |
| **Message with newlines** | Valid — multiline input preserves newlines. Stored with `\n` in Firestore |
| **User logs out before offline feedback syncs** | Firestore SDK handles this — the queued write will still attempt to sync. Security rules may reject if auth state is lost |
| **Very long category chip text** | Chip text is short and hardcoded. Wrapping flex row handles 2×2 layout on narrow screens |
| **User on very small screen** | Stars still fit (5 × 36px + gaps < 320px). Chips wrap to second row. Message field scrolls |
| **Dark mode** | Star filled colour (#F59E0B amber) is legible on both dark and light backgrounds. All other colours from theme |

---

## 13. Accessibility

| Element | `accessibilityLabel` | `accessibilityRole` | Notes |
|---------|---------------------|---------------------|-------|
| Star icon (each) | `"Rate {n} out of 5 stars"` | `button` | `accessibilityState={{ selected: index < rating }}` |
| Star row container | `"Rating: {rating} out of 5"` | — | Updates as user taps stars |
| Category chips | `"{category name}"` (from label) | `button` | `accessibilityState={{ selected }}` |
| Message input | `"Your message"` (from label) | — (TextInput default) | — |
| Character counter | `"{count} of 500 characters used"` | `text` | Live region for screen reader updates |
| Submit button | `"Submit feedback"` | `button` | Announces disabled state when `isValid` is false |
| Back arrow | `"Go back to Profile"` | `button` | — |

### Screen Reader Flow

1. Title: "Send Feedback" announced from Appbar
2. "How would you rate Drive Lens?" — heading
3. Star buttons 1-5, each announcing current selection state
4. "What's this about?" — heading
5. Category chips, each announcing selected/unselected
6. Message TextInput
7. Character counter
8. Submit button (disabled/enabled state)

---

## 14. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Screen enter | Slide from right (expo-router stack default) | 300ms | Platform spring |
| Star fill | Scale pulse 1.0 → 1.2 → 1.0 + colour change | 200ms | `spring` |
| Chip selection | Background fill transition (Paper default) | 200ms | `easeInOut` |
| Submit button loading | Fade in ActivityIndicator, label text fades out | 150ms | `easeOut` |
| Snackbar enter | Slide up from bottom | 250ms | `easeOut` |
| Snackbar exit + navigate | Snackbar dismiss → 100ms → screen slides right (back) | 300ms | Platform spring |

---

## 15. Design Tokens

| Token | Light Theme | Dark Theme |
|-------|-------------|------------|
| Screen background | `#FFFFFF` | `#000000` |
| Star filled | `#F59E0B` (amber) | `#F59E0B` |
| Star unfilled | `#60646C` (onSurfaceVariant) | `#B0B4BA` |
| Chip selected bg | `#208AEF` (primary) | `#208AEF` |
| Chip selected text | `#FFFFFF` | `#FFFFFF` |
| Chip unselected border | `#E0E1E6` (outline) | `#2E3135` |
| Message input outline | `#E0E1E6` (outline) | `#2E3135` |
| Message input focus | `#208AEF` (primary) | `#208AEF` |
| Counter text normal | `#60646C` (onSurfaceVariant) | `#B0B4BA` |
| Counter text at limit | `#DC3545` (error) | `#DC3545` |
| Submit button bg | `#208AEF` (primary) | `#208AEF` |
| Submit button disabled | 38% opacity (Paper default) | 38% opacity |

---

## 16. Admin Dashboard (Future — v1.1)

### Overview

The admin dashboard is a separate interface (web-based or a hidden screen within the app gated by `admin` custom claim) for managing feedback submissions.

### Route

- **Web**: `/admin/feedback` (Firebase Hosting or standalone React app)
- **In-app** (alternative): Hidden tab or deep link accessible only to admin-claimed users

### Admin Dashboard Layout

```
┌──────────────────────────────────────────────────────┐
│  Feedback Dashboard                         Admin    │
│                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │   127    │ │   4.2    │ │    23    │ │   8    │ │
│  │  Total   │ │  Avg     │ │   New    │ │ Open   │ │
│  │ Feedback │ │  Rating  │ │          │ │        │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
│                                                      │
│  Filter: [All ▾] [Bug ▾] [Feature ▾]  Sort: [Date ▾]│
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ ★★★★☆  Bug Report             🔵 New        │    │
│  │ "The map sometimes freezes when I zoom in..."│    │
│  │ User: abc123 • May 18, 2026                  │    │
│  ├──────────────────────────────────────────────┤    │
│  │ ★★★★★  Feature Request        🟡 Reviewed   │    │
│  │ "Would love to see ETA for nearby alerts..." │    │
│  │ User: def456 • May 17, 2026                  │    │
│  ├──────────────────────────────────────────────┤    │
│  │ ★★☆☆☆  Complaint              🟢 Resolved   │    │
│  │ "Notifications are too frequent during..."   │    │
│  │ User: ghi789 • May 16, 2026                  │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
└──────────────────────────────────────────────────────┘
```

### Status Badges

| Status | Colour | Badge | Description |
|--------|--------|-------|-------------|
| `new` | Blue `#3B82F6` | 🔵 New | Just submitted, not yet reviewed |
| `reviewed` | Amber `#F59E0B` | 🟡 Reviewed | Admin has seen it, action pending |
| `resolved` | Green `#22C55E` | 🟢 Resolved | Issue addressed or response sent |

### Status Transition

```
new → reviewed
  → Admin reads feedback and clicks "Mark as Reviewed"
  → updateDoc: { status: "reviewed", reviewedAt: serverTimestamp() }

reviewed → resolved
  → Admin resolves the issue and clicks "Mark as Resolved"
  → updateDoc: { status: "resolved", resolvedAt: serverTimestamp(), adminNotes: "..." }

Any status → Any status
  → Admins can change status freely (e.g., reopen resolved items)
```

### Summary Statistics

| Stat | Query | Display |
|------|-------|---------|
| Total submissions | `getCountFromServer(collection(db, "feedback"))` | Number card |
| Average rating | Aggregate query or client-side calculation | Number card with ★ icon |
| By category | Group-by on `category` field | Pie chart or bar chart |
| By status | Group-by on `status` field | Coloured number cards |
| Trend (future) | `createdAt` bucketed by week | Line chart |

---

## 17. Implementation Notes

| Aspect | Detail |
|--------|--------|
| **Entry point** | Add `List.Item` to Profile screen — either in About section or as a new "Feedback" section card |
| **Screen type** | Stack screen (push from Profile) or Modal — both work. Stack is simpler |
| **No Formik needed** | Simple form with 3 fields — direct `useState` is sufficient |
| **Star component** | Build with 5 `IconButton` components. No need for a third-party star rating library |
| **Category mapping** | Display labels → Firestore values: `{ "Bug Report": "bug", "Feature Request": "feature", "General Feedback": "general", "Complaint": "complaint" }` |
| **Admin dashboard** | Defer to v1.1. Will likely be a React web app deployed to Firebase Hosting, sharing the same Firestore |
| **Rate limiting** | Future: prevent spam by limiting to 5 feedback submissions per user per day (via security rules or Cloud Function) |
| **Analytics events** | `feedback_screen_opened`, `feedback_submitted { rating, category }`, `feedback_submission_failed` |
