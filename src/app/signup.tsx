import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import { Stack, useRouter } from 'expo-router';
import { useRef, useState, type ComponentProps } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { validateAuthForm, type AuthErrors, type AuthMode } from '@/utils/auth-validation';
import { supabase } from '../../utils/supabase';

export default function SignupScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [message, setMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // A ref changes immediately (state waits for the next render), so a fast double tap cannot send twice.
  const inFlight = useRef(false);

  const isSignup = mode === 'signup';

  // Switching mode clears passwords and old messages so nothing stale carries over.
  const switchMode = () => {
    if (submitting) return;
    setAuthError('');
    setMode(isSignup ? 'signin' : 'signup');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setMessage('');
  };

  const handleSubmit = async () => {
    if (inFlight.current) return;
    setMessage('');
    setAuthError('');

    const found = validateAuthForm(mode, { fullName, email, password, confirmPassword });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (!supabase) {
      setAuthError('Supabase is not configured. Copy .env.example to .env and fill in your project URL and publishable key.');
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    try {
      const { data, error } = isSignup
        ? await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { full_name: fullName.trim() } }, // stored as user_metadata.full_name
          })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });

      if (error) {
        // Network failures come back as a retryable fetch error, not as a thrown exception.
        setAuthError(
          isAuthRetryableFetchError(error)
            ? 'Could not reach the server. Check your connection and try again.'
            : error.message,
        );
        return;
      }
      setPassword('');
      setConfirmPassword('');
      // A user without a session is NOT signed in (e.g. email confirmation is switched on).
      if (data.session) {
        router.replace('/profile');
      } else {
        setMessage('Account created. Check your email to confirm it, then sign in. You are not signed in yet.');
      }
    } catch {
      setAuthError('Could not reach the server. Check your connection and try again.');
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: isSignup ? 'Create account' : 'Sign in' }} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{isSignup ? 'Join CampusStore' : 'Welcome back'}</Text>
          <Text style={styles.subtitle}>
            {isSignup ? 'Create an account with your college email.' : 'Sign in to see your profile.'}
          </Text>

          {isSignup && (
            <Field
              label="Full name"
              value={fullName}
              onChangeText={setFullName}
              error={errors.fullName}
              autoCapitalize="words"
              autoComplete="name"
            />
          )}
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
          />
          {isSignup && (
            <Field
              label="Confirm password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              error={errors.confirmPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
            />
          )}

          <Pressable
            style={({ pressed }) => [styles.submit, (pressed || submitting) && styles.pressed]}
            onPress={handleSubmit}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel={isSignup ? 'Create account' : 'Sign in'}
            accessibilityState={{ disabled: submitting, busy: submitting }}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Sign in'}</Text>
            )}
          </Pressable>

          {authError !== '' && (
            <Text style={[styles.message, styles.authError]} accessibilityRole="alert">
              {authError}
            </Text>
          )}

          {message !== '' && (
            <Text style={styles.message} accessibilityRole="alert">
              {message}
            </Text>
          )}

          <Pressable
            onPress={switchMode}
            accessibilityRole="button"
            accessibilityLabel={isSignup ? 'Switch to sign in' : 'Switch to create account'}
            style={styles.switch}
          >
            <Text style={styles.switchText}>
              {isSignup ? 'Already have an account? Sign in' : 'New here? Create an account'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Back to shopping"
            style={styles.switch}
          >
            <Text style={styles.backText}>Back to shopping</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type FieldProps = ComponentProps<typeof TextInput> & {
  label: string;
  error?: string;
};

// One labelled input with its error text underneath.
function Field({ label, error, ...inputProps }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, error && styles.inputError]}
        accessibilityLabel={label}
        placeholderTextColor="#94A3B8"
        autoCorrect={false}
        {...inputProps}
      />
      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 15,
    color: '#475569',
    marginTop: 4,
    marginBottom: 20,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  inputError: {
    borderColor: '#B91C1C',
  },
  error: {
    color: '#B91C1C',
    fontSize: 13,
    marginTop: 4,
  },
  submit: {
    backgroundColor: '#1E3A8A',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  pressed: {
    opacity: 0.8,
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  message: {
    marginTop: 14,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#E0F2FE',
    borderRadius: 8,
    padding: 10,
  },
  authError: {
    backgroundColor: '#FEE2E2',
    color: '#991B1B',
  },
  switch: {
    marginTop: 16,
    alignItems: 'center',
  },
  switchText: {
    color: '#1E3A8A',
    fontWeight: '600',
    fontSize: 15,
  },
  backText: {
    color: '#475569',
    fontSize: 14,
  },
});
