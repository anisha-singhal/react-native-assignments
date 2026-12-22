import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Public values only: the project URL and the publishable key. Never a secret/service-role key.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// null when .env is missing, so screens can show a readable configuration error instead of crashing.
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          // Phones: keep the session in AsyncStorage so it survives an app restart.
          // Web: the SDK's default (localStorage) is used.
          ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false, // no OAuth/magic-link redirects in this app
        },
      })
    : null;
