import { isAuthRetryableFetchError, type User } from '@supabase/supabase-js';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCart } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

type Problem = { message: string; action: 'retry' | 'signin' };

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [attempt, setAttempt] = useState(0); // bump to retry
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const { clearCart } = useCart();

  // Every time this screen comes into focus (Back, tab switch, deep link) bump `attempt`,
  // so the check below runs again and a signed-out session can never show old details.
  // (A20 fix: the check used to sit inside this callback with `attempt` as an unused dependency;
  // the React Compiler dropped that dependency, so the Retry button did nothing.)
  useFocusEffect(useCallback(() => setAttempt((n) => n + 1), []));

  useEffect(() => {
    let active = true;
    // Start every check from a blank screen so an old user's details never show after a failure.
    setUser(null);
    setProblem(null);
    setLoading(true);

    async function check() {
      if (!supabase) {
        setProblem({ message: 'Supabase is not configured. Copy .env.example to .env and fill in your project URL and publishable key.', action: 'retry' });
        setLoading(false);
        return;
      }
      // 1. Is there a session stored on this device?
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (!active) return;
      if (sessionError) {
        setProblem({ message: `Could not read your session: ${sessionError.message}`, action: 'signin' });
        setLoading(false);
        return;
      }
      if (!sessionData.session) {
        router.replace('/signup'); // guest: go to the form, nothing private is rendered
        return;
      }
      // 2. Ask the Auth server to confirm who this session belongs to.
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !userData.user) {
        if (userError && isAuthRetryableFetchError(userError)) {
          setProblem({ message: 'Could not reach the server. Check your connection and try again.', action: 'retry' });
        } else {
          // The server rejected this session, so drop it from the device (A20 fix). Otherwise the
          // dead session would keep this screen stuck on "expired" instead of the normal guest flow.
          await supabase.auth.signOut({ scope: 'local' });
          if (!active) return;
          setProblem({ message: 'Your session has expired or is no longer valid. Please sign in again.', action: 'signin' });
        }
        setLoading(false);
        return;
      }
      setUser(userData.user);
      setLoading(false);
    }

    check();
    return () => {
      active = false;
    };
  }, [attempt, router]);

  const handleLogout = async () => {
    if (!supabase || signingOut) return;
    setSigningOut(true);
    setLogoutError('');
    // scope 'local' signs out this device only.
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    setSigningOut(false);
    if (error) {
      setLogoutError(`Sign out did not complete: ${error.message}`);
      return;
    }
    clearCart(); // the next person on this phone must not see this basket
    setUser(null);
    router.replace('/signup');
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.muted}>Checking your account...</Text>
      </View>
    );
  }

  if (problem || !user) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <Text style={styles.bigIcon}>⚠️</Text>
        <Text style={styles.problem} accessibilityRole="alert">
          {problem?.message ?? 'Something went wrong.'}
        </Text>
        {problem?.action === 'signin' ? (
          <PrimaryButton label="Sign In" onPress={() => router.replace('/signup')} />
        ) : (
          <PrimaryButton label="Retry" onPress={() => setAttempt((n) => n + 1)} />
        )}
      </View>
    );
  }

  // Metadata is only used for display. Users can edit it, so it must never decide permissions.
  const fullName =
    typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim() !== ''
      ? user.user_metadata.full_name.trim()
      : 'CampusStore student';
  const email = user.email ?? 'No email on file';
  const initials = getInitials(fullName === 'CampusStore student' ? email : fullName);
  const joined = user.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Unknown';

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: 'Profile' }} />
      <View style={styles.card}>
        <View style={styles.avatar} accessibilityLabel={`Initials ${initials}`}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.email}>{email}</Text>
        <Text style={styles.muted}>Member since {joined}</Text>
      </View>
      <PrimaryButton label="Back to Home" onPress={() => router.replace('/')} />
      <Pressable
        style={({ pressed }) => [styles.logout, (pressed || signingOut) && styles.pressed]}
        onPress={handleLogout}
        disabled={signingOut}
        accessibilityRole="button"
        accessibilityLabel="Log out"
        accessibilityState={{ disabled: signingOut, busy: signingOut }}
      >
        {signingOut ? <ActivityIndicator color="#B91C1C" /> : <Text style={styles.logoutText}>Log out</Text>}
      </Pressable>
      {logoutError !== '' && (
        <Text style={styles.problem} accessibilityRole="alert">
          {logoutError}
        </Text>
      )}
    </SafeAreaView>
  );
}

function getInitials(text: string) {
  const parts = text.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? '')).toUpperCase();
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 20,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1E3A8A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  email: {
    fontSize: 15,
    color: '#334155',
    marginTop: 4,
  },
  muted: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
  },
  bigIcon: {
    fontSize: 44,
  },
  problem: {
    fontSize: 15,
    color: '#991B1B',
    textAlign: 'center',
    marginTop: 10,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#1E3A8A',
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 24,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  pressed: {
    opacity: 0.8,
  },
  logout: {
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#B91C1C',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: '#B91C1C',
    fontWeight: 'bold',
    fontSize: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
