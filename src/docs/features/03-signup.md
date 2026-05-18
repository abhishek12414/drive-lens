# 03 — Sign Up

> **Screen Reference:** `featureScreens/3.jpeg`
> **Route:** `(auth)/signup`
> **Priority:** P0 — Critical path to new user onboarding

---

## 1. Purpose

The Sign Up screen allows new drivers to create a Drive Lens account using email and password. On success it creates a Firebase Auth user **and** a corresponding Firestore user document with sensible defaults, then AuthGate auto-redirects the driver to the Home Dashboard.

---

## 2. User Stories

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| SU-1 | As a new driver, I want to create an account with my email and password | Email, Password, and Confirm Password fields present; Sign Up button triggers `createUserWithEmailAndPassword` |
| SU-2 | As a new user, I want clear password requirements so I choose a strong password | Validation message explains all 5 rules (length, upper, lower, number, special) |
| SU-3 | As a new user, I want to confirm my password to avoid typos | Confirm Password field validates match against Password field via Yup `.oneOf([ref('password')])` |
| SU-4 | As a user who already has an account, I want to get back to Login quickly | "Already have an account? Login" link visible, navigates back to `(auth)/login` |
| SU-5 | As a user, I want the Sign Up button disabled while the form is submitting | Button shows loading spinner, all fields disabled during submission |
| SU-6 | As a new user, I expect a Firestore profile to be created automatically | User doc created at `users/{uid}` with email, empty displayName, empty avatarUrl, broadcastRadius 10, createdAt serverTimestamp |

---

## 3. UI Layout

```
┌─────────────────────────────────┐
│          (SafeAreaView)         │
│                                 │
│         "Drive Lens"            │  ← headlineLarge, primary color (#208AEF), bold 700
│      Create your account        │  ← bodyLarge, onSurfaceVariant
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
│  │ placeholder: Create a   │    │     Right icon toggles visibility
│  │ password                │    │
│  └─────────────────────────┘    │
│  ⚠ "Must Contain 6 Characters…"│  ← HelperText, error color
│                                 │
│  ┌─────────────────────────┐    │
│  │ Confirm Password    👁  │    │  ← TextInput, outlined, secureTextEntry
│  │ placeholder: Confirm    │    │     Right icon toggles visibility
│  │ your password           │    │
│  └─────────────────────────┘    │
│  ⚠ "Passwords must match"      │  ← HelperText, error color
│                                 │
│  ⚠ "An account with this email…"│ ← Server error, centered, error color
│                                 │
│  ┌─────────────────────────┐    │
│  │       SIGN UP           │    │  ← Button, mode="contained", full width, borderRadius 12
│  └─────────────────────────┘    │
│                                 │
│  Already have an account?       │  ← bodyMedium, onSurfaceVariant
│  Login                          │  ← inline bold text (600), primary color, tappable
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
| Mode | `outlined` |
| Outline border radius | 12 |
| Validation | Yup: `string().email("Invalid email address").required("This is a required field")` — via `validateField(ValidationType.EMAIL)` |
| Error display | `<HelperText type="error">` below field, visible after first blur if invalid |

### Password Field

| Property | Value |
|----------|-------|
| Label | "Password" |
| Placeholder | "Create a password" |
| Secure text entry | `true` (toggleable via eye icon) |
| Auto-capitalize | `none` |
| Auto-complete | `new-password` |
| Mode | `outlined` |
| Outline border radius | 12 |
| Validation | Yup: `string().matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*\-+])(?=.{6,})/, errorMsg).required(...)` — via `validateField(ValidationType.PASSWORD)` |
| Right icon | Eye / Eye-off toggle — `TextInput.Icon` component, color `onSurfaceVariant` |
| Error display | `<HelperText type="error">` below field |

#### Password Rules Breakdown

| Rule | Regex Part | Example Pass | Example Fail |
|------|-----------|--------------|--------------|
| Min 6 characters | `(?=.{6,})` | `Abcd1!` | `Ab1!` |
| One uppercase letter | `(?=.*[A-Z])` | `A` | `abcd1!` |
| One lowercase letter | `(?=.*[a-z])` | `a` | `ABCD1!` |
| One number | `(?=.*[0-9])` | `1` | `Abcde!` |
| One special character | `(?=.*[!@#$%^&*\-+])` | `!` | `Abcde1` |

**Full regex:**
```
/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*-+])(?=.{6,})/
```

**Error message when any rule fails:**
"Must Contain 6 Characters, One Uppercase, One Lowercase, One Number and One Special Case Character"

### Confirm Password Field

| Property | Value |
|----------|-------|
| Label | "Confirm Password" |
| Placeholder | "Confirm your password" |
| Secure text entry | `true` (toggleable via eye icon) |
| Auto-capitalize | `none` |
| Mode | `outlined` |
| Outline border radius | 12 |
| Validation | Yup: `string().oneOf([yup.ref('password')], 'Passwords must match').required(...)` — via `validateField(ValidationType.RETYPED_PASSWORD)` |
| Right icon | Eye / Eye-off toggle — `TextInput.Icon` component, color `onSurfaceVariant` |
| Error display | `<HelperText type="error">` below field |

---

## 5. Form Behavior

### Formik Configuration

```
initialValues: { email: "", password: "", confirmPassword: "" }
validationSchema: signupValidationSchema (from helpers/validation/auth.ts)
validateOnBlur: true (default)
validateOnChange: true (default — errors clear as user types valid input)
```

### Submission Flow

```
User taps "Sign Up"
  → Formik validates all 3 fields
  → If validation fails: show field-level errors, do NOT submit
  → If validation passes:
      → Set isSubmitting = true
      → Clear any previous server error (setError(""))
      → Call signup(email.trim(), password) from AuthContext
          → Internally: createUserWithEmailAndPassword(auth, email, password)
          → On success:
              → Creates Firestore doc at users/{uid}:
                  {
                    email: credential.user.email,
                    displayName: "",
                    avatarUrl: "",
                    broadcastRadius: 10,
                    createdAt: serverTimestamp()
                  }
              → AuthGate detects user via onAuthStateChanged
              → Auto-redirect to (main)/index
          → On error:
              → Parse Firebase error code
              → Display server error message (centered between fields and button)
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
| Password fails regex | "Must Contain 6 Characters, One Uppercase, One Lowercase, One Number and One Special Case Character" | After blur or on change |
| Confirm Password empty | "This is a required field" | After blur on empty field |
| Confirm Password doesn't match | "Passwords must match" | After blur or on change (re-evaluates when Password field changes too) |

### Server Errors (from Firebase)

| Firebase Code | Displayed Message | UX Detail |
|---------------|-------------------|-----------|
| `auth/email-already-in-use` | "An account with this email already exists" | User must change email or navigate to Login |
| `auth/weak-password` | "Password is too weak" | Fallback — rare since client-side regex is stricter than Firebase's default 6-char rule |
| Any other code | "Something went wrong. Please try again." | Catch-all fallback for unexpected errors |

**Error placement**: Centered text between the Confirm Password field and Sign Up button, `bodySmall`, `error` color from theme.

---

## 7. Interaction Micro-Details

| Interaction | Behavior |
|-------------|----------|
| **Tapping Email field** | Keyboard opens with `email-address` type; field gets outlined focus border (primary color) |
| **Tapping Password field** | Keyboard opens with default type; `secureTextEntry` active by default |
| **Tapping Confirm Password field** | Keyboard opens with default type; `secureTextEntry` active by default |
| **Tapping eye icon (Password)** | Toggles password visibility instantly; icon toggles `eye` ↔ `eye-off`; independent of Confirm Password visibility |
| **Tapping eye icon (Confirm Password)** | Toggles confirm password visibility; independent of Password visibility |
| **Tapping Sign Up with empty fields** | Formik marks all 3 fields as touched → all show "This is a required field" |
| **Tapping Sign Up with valid fields** | Button shows `<ActivityIndicator>` via Paper's `loading` prop; all fields become `disabled`; footer link disabled |
| **Successful signup** | No visible success state on this screen — AuthGate immediately navigates to Home Dashboard |
| **Tapping "Login"** | `router.back()` — pops back to the Login screen (slide-from-right reverse animation) |
| **Hardware back button (Android)** | `router.back()` — returns to Login screen |
| **Keyboard "Next" / "Done"** | Email → focus moves to Password. Password → focus moves to Confirm Password. Confirm Password → triggers form submit |

---

## 8. Keyboard Handling

- `KeyboardAvoidingView` wraps the content:
  - iOS: `behavior="padding"`
  - Android: `behavior="height"`
- Content is centered vertically within the available space (`justifyContent: "center"`).
- When keyboard opens, the form scrolls up so the active field is fully visible.
- `keyboardShouldPersistTaps="handled"` to allow tapping outside keyboard to dismiss.
- Horizontal padding: 24px on both sides.

---

## 9. Firestore User Document

Upon successful `createUserWithEmailAndPassword`, a document is created at `users/{uid}`:

| Field | Type | Initial Value | Notes |
|-------|------|---------------|-------|
| `email` | `string` | `credential.user.email` | From Firebase Auth |
| `displayName` | `string` | `""` | User sets this later in Profile |
| `avatarUrl` | `string` | `""` | User sets this later in Profile |
| `broadcastRadius` | `number` | `10` | Default 10 km; configurable in settings |
| `createdAt` | `Timestamp` | `serverTimestamp()` | Server-generated for consistency |

**Important**: The Firestore write happens *after* the Auth user is created but *before* the component reacts to `onAuthStateChanged`. If the Firestore write fails, the Auth user still exists — the app should handle a missing user doc gracefully on the Home screen.

---

## 10. Accessibility

| Element | Label | Role |
|---------|-------|------|
| Email input | "Email" (from label prop) | `none` (TextInput default) |
| Password input | "Password" (from label prop) | `none` |
| Confirm Password input | "Confirm Password" (from label prop) | `none` |
| Eye icon (Password) | "Toggle password visibility" | `button` |
| Eye icon (Confirm Password) | "Toggle confirm password visibility" | `button` |
| Sign Up button | "Sign Up" | `button` |
| Login link | "Login" | `link` |

---

## 11. Edge Cases

| Scenario | Behavior |
|----------|----------|
| User pastes email with leading/trailing spaces | `email.trim()` is called before calling `signup()` in `handleSignup` |
| User's password has special characters beyond the allowed set | Works as-is — Firebase accepts any characters; regex only *requires* one from `!@#$%^&*-+` but doesn't block others |
| Password and Confirm Password mismatch | "Passwords must match" error appears below Confirm Password on blur or change |
| User taps Sign Up rapidly multiple times | `isSubmitting` flag prevents duplicate `createUserWithEmailAndPassword` calls |
| Firebase is down or unreachable | Catch-all → "Something went wrong. Please try again." |
| Email already registered in Firebase | `auth/email-already-in-use` → "An account with this email already exists" |
| Firestore write fails after Auth user is created | Auth user exists but user doc is missing — app should handle gracefully (create doc on next login or in Home screen) |
| User is already logged in but navigates to signup URL | AuthGate redirects to (main) immediately |
| Screen in dark mode | All colors from Paper theme via `useTheme()`; no hardcoded colors. Background `#000000`, surface `#121212`, text `#FFFFFF` / `#B0B4BA` |
| Very long email address | TextInput scrolls horizontally; no truncation |
| Password manager autofill | Works with `autoComplete="new-password"` on Password and Confirm Password fields |

---

## 12. Animation Details

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Screen entrance | Slide-from-right (expo-router stack default) | 300ms | `easeInOut` |
| Field focus border | Instant color change to primary | 0ms | — |
| Error text appear | Fade in via HelperText | 200ms | default |
| Button loading spinner | ActivityIndicator rotation | continuous | — |
| Screen exit (back to Login) | Slide-to-right reverse | 300ms | `easeInOut` |

---

## 13. Design Tokens

| Token | Light | Dark |
|-------|-------|------|
| Background | `#FFFFFF` | `#000000` |
| Title text ("Drive Lens") | `#208AEF` (brand primary) | `#208AEF` |
| Subtitle text | `#60646C` (`onSurfaceVariant`) | `#B0B4BA` |
| Input outline (default) | `#E0E1E6` (`outline`) | `#2E3135` |
| Input outline (focused) | `#208AEF` (`primary`) | `#208AEF` |
| Input outline (error) | `#DC3545` (`error`) | `#DC3545` |
| Input text | `#000000` (`onSurface`) | `#FFFFFF` |
| Placeholder text | `#60646C` | `#B0B4BA` |
| Helper error text | `#DC3545` | `#DC3545` |
| Eye icon | `#60646C` (`onSurfaceVariant`) | `#B0B4BA` |
| Button fill | `#208AEF` | `#208AEF` |
| Button text | `#FFFFFF` | `#FFFFFF` |
| Footer text | `#60646C` | `#B0B4BA` |
| Footer link | `#208AEF` | `#208AEF` |

---

## 14. Analytics Events (future)

| Event | Payload |
|-------|---------|
| `signup_screen_viewed` | — |
| `signup_attempted` | `{ method: "email" }` |
| `signup_succeeded` | `{ method: "email" }` |
| `signup_failed` | `{ error_code: "auth/..." }` |
| `login_link_tapped` | — |
