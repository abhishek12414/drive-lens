import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';

/** Anchor route while auth resolves, and fallback for deep links. */
export default function Index() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Redirect href="/(main)/(tabs)" />;
  return <Redirect href="/(auth)/login" />;
}
