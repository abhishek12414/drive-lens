# 02 — Login

> **Screen Reference:** `featureScreens/2.jpeg`
> **Route:** `(auth)/login`
> **Priority:** P0 — Critical path to app access

---

## 1. Purpose

The Login screen is the primary entry point for returning users. It authenticates the driver via email + password using Firebase Auth and redirects them to the Home Dashboard upon success.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| LG-1 | As a returning driver, I want to sign in with my email and password | Email + password fields present, Login button triggers `signInWithEmailAndPassword` |
| LG-2 | As a user who forgot my password, I want to reach the reset flow quickly | "Forgot Password?" link is visible and tappable, navigates to `(auth)/forgot-password` |
| LG-3 | As a new user who landed on login by mistake, I want to get to Sign Up | "Don't have an account? Sign Up" link visible, navigates to `(auth)/signup` |
| LG-4 | As a user, I want to see clear error messages when login fails | Specific messages for invalid credentials, too many attempts, network errors |
| LG-5 | As a user, I want the Login button disabled while the form is submitting | Button shows loading spinner, all fields disabled during submission |

---

## 3. UI Layout

```
┌─────────────────────────────────┐
│          (SafeAreaView)         │
│                                 │
│         "Drive Lens"            │  ← headlineLarge, primary color, bold
│      Sign in to continue        │  ← bodyLarge, onSurfaceVariant
│                                 │
│  ┌─────────────────────────┐    │
│  │ Email                   │    │  ← TextInput, outlined, email-address keyboard
│  │ placeholder: Enter your │    │
│  │ email                   │    │
│  └─────────────────────────┘    │
│  ⚠ "Invalid email address"     │  ← HelperText, error color (only if touched + invalid)
│                                 │
│  ┌─────────────────────────┐    │
│  │ Password            👁  │    │  ← TextInput, outlined, secureTextEntry
│  │ placeholder: Enter your │    │     Right icon toggles visibility
│  │ password                │    │
│  └─────────────────────────┘    │
│  ⚠ "This is a required field"  │  ← HelperText, error color
│                                 │
│  ⚠ "Invalid email or password" │  ← Server error, centered, error color
│                                 │
│  ┌─────────────────────────┐    │
│  │        LOGIN            │    │  ← Button, mode="contained", full width
│  └─────────────────────────┘    │
│                                 │
│      Forgot Password?           │  ← bodyMedium, bold, primary color, tappable
│                                 │
│  Don't have an account?         │  ← bodyMedium, onSurfaceVariant
│  Sign Up                        │  ← inline bold text, primary color, tappable
│                                 │
└─────────────────────────────────┘
```

---

## 4. Field Specifications

### Email Field

| Property | Value |
|----------|-------|
| Label | "Email" |
| Placeholder | "Enter your email" |
| Keyboard type | `email-address` |
| Auto-capitalize | `none` |
| Auto-complete | `email` |
| Validation | Yup: `string().email("Invalid email address").required("This is a required field")` |
| Error display | `<HelperText type="error">` below field, visible after first blur if invalid |

### Password Field

| Property | Value |
|----------|-------|
| Label | "Password" |
| Placeholder | "Enter your password" |
| Secure text entry | `true` (toggleable via eye icon) |
| Auto-capitalize | `none` |
| Auto-complete | `password` |
| Validation | Yup: `string().required("This is a required field")` (no strength rules on login) |
| Right icon | Eye / Eye-off toggle — `TextInput.Icon` component |
| Error display | `<HelperText type="error">` below field |

---

## 5. Form Behavior

### Formik Configuration

```
initialValues: { email: "", password: "" }
validationSchema: loginValidationSchema (from helpers/validation/auth.ts)
validateOnBlur: true (default)
validateOnChange: true (default — errors clear as user types)
```

### Submission Flow

```
User taps "Login"
  → Formik validates all fields
  → If validation fails: show field-level errors, do NOT submit
  → If validation passes:
      → Set isSubmitting = true
      → Call signInWithEmailAndPassword(auth, email, password)
      → On success:
          → AuthGate detects user, redirects to (main)
      → On error:
          → Parse Firebase error code
          → Display server error message
          → Set isSubmitting = false
```

---

## 6. Error States

### Field-Level Errors (from Yup)

| Condition | Error Message | Shown When |
|-----------|---------------|------------|
| Email empty | "This is a required field" | After blur on empty field |
| Email invalid format | "Invalid email address" | After blur or on change |
| Password empty | "This is a required field" | After blur on empty field |

### Server Errors (from Firebase)

| Firebase Code | Displayed Message | UX Detail |
|---------------|-------------------|-----------|
| `auth/invalid-credential` | "Invalid email or password" | Intentionally vague for security |
| `auth/user-not-found` | "Invalid email or password" | Same message (don't reveal if email exists) |
| `auth/too-many-requests` | "Too many attempts. Please try again later." | Firebase rate-limiting kicked in |
| `auth/network-request-failed` | "No internet connection. Check your network." | Device is offline |
| Any other code | "Something went wrong. Please try again." | Catch-all fallback |

**Error placement**: Centered text between the password field and Login button, `bodySmall`, `error` color.

---

## 7. Interaction Micro-Details

| Interaction | Behavior |
|-------------|----------|
| **Tapping Email field** | Keyboard opens with `email-address` type, field gets outlined focus border (primary color) |
| **Tapping Password field** | Keyboard opens with default type, secureTextEntry active by default |
| **Tapping eye icon** | Toggles password visibility instantly; icon changes from `eye` → `eye-off` |
| **Tapping Login with empty fields** | Formik marks both fields as touched → both show "This is a required field" |
| **Tapping Login with valid fields** | Button shows `<ActivityIndicator>` via Paper's `loading` prop; both fields become `disabled`; all tappable links disabled |
| **Successful login** | No visible success state on this screen — AuthGate immediately navigates to Home |
| **Tapping "Forgot Password?"** | `router.push("/(auth)/forgot-password")` — slide-from-right animation |
| **Tapping "Sign Up"** | `router.push("/(auth)/signup")` — slide-from-right animation |
| **Hardware back button (Android)** | Exits the app (login is the root of the auth stack) |
| **Keyboard "Done" / "Return"** | On email field: moves focus to password field. On password field: triggers form submit |

---

## 8. Keyboard Handling

- `KeyboardAvoidingView` wraps the content:
  - iOS: `behavior="padding"`
  - Android: `behavior="height"`
- Content is centered vertically within the available space.
- When keyboard opens, the form scrolls up so the active field is fully visible.
- `keyboardShouldPersistTaps="handled"` to allow tapping outside keyboard to dismiss.

---

## 9. Accessibility

| Element | Label | Role |
|---------|-------|------|
| Email input | "Email" (from label prop) | `none` (TextInput default) |
| Password input | "Password" (from label prop) | `none` |
| Eye icon | "Toggle password visibility" | `button` |
| Login button | "Login" | `button` |
| Forgot Password link | "Forgot Password?" | `link` |
| Sign Up link | "Sign Up" | `link` |

---

## 10. Edge Cases

| Scenario | Behavior |
|----------|----------|
| User pastes email with leading/trailing spaces | Trim before submission (Formik `onSubmit` should `values.email.trim()`) |
| User's password has special characters | Works as-is — Firebase accepts any characters |
| User taps Login rapidly multiple times | `isSubmitting` prevents duplicate requests |
| Firebase is down | `auth/network-request-failed` → "No internet connection" message |
| User is already logged in but navigates to login URL | AuthGate redirects to (main) immediately |
| Screen in dark mode | All colors from Paper theme; no hardcoded colors in this screen |

---

## 11. Analytics Events (future)

| Event | Payload |
|-------|---------|
| `login_screen_viewed` | — |
| `login_attempted` | `{ method: "email" }` |
| `login_succeeded` | `{ method: "email" }` |
| `login_failed` | `{ error_code: "auth/..." }` |
| `forgot_password_tapped` | — |
| `signup_link_tapped` | — |
