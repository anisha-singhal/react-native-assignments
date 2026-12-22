import { Stack, useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import {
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

export default function SignupScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [message, setMessage] = useState('');

  const isSignup = mode === 'signup';

  // Switching mode clears passwords and old messages so nothing stale carries over.
  const switchMode = () => {
    setMode(isSignup ? 'signin' : 'signup');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setMessage('');
  };

  const handleSubmit = () => {
    const found = validateAuthForm(mode, { fullName, email, password, confirmPassword });
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage('');
      return;
    }
    // A16: the form is valid, but nobody is signed in yet. Supabase Auth is connected in A17.
    setMessage(
      isSignup
        ? `Form looks good, ${fullName.trim()}. Account creation is coming next; you are not signed in.`
        : 'Form looks good. Sign-in is coming next; you are not signed in.',
    );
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
            style={({ pressed }) => [styles.submit, pressed && styles.pressed]}
            onPress={handleSubmit}
            accessibilityRole="button"
            accessibilityLabel={isSignup ? 'Create account' : 'Sign in'}
          >
            <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Sign in'}</Text>
          </Pressable>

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
