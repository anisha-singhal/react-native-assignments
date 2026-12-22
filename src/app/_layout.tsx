import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AppState, Platform, useColorScheme, type AppStateStatus } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CartProvider } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

SplashScreen.preventAutoHideAsync();

// Root Stack: the (tabs) group is the base screen, category/[id] opens on top of it.
export default function RootLayout() {
  const colorScheme = useColorScheme();

  // Phones: refresh the auth token only while the app is in the foreground.
  useEffect(() => {
    const client = supabase;
    if (!client || Platform.OS === 'web') return;

    const update = (state: AppStateStatus) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    };
    if (AppState.currentState === 'active') client.auth.startAutoRefresh();
    const subscription = AppState.addEventListener('change', update);
    return () => {
      subscription.remove();
      client.auth.stopAutoRefresh();
    };
  }, []);
  // CartProvider wraps the whole Stack once, so the basket survives navigation between screens.
  return (
    <CartProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </CartProvider>
  );
}
