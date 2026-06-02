export default function Index() {
  // AuthGate in _layout.tsx handles all auth-based navigation.
  // This screen is never visible — it's immediately replaced by
  // /(auth)/login or /(main) depending on auth state.
  return null;
}
