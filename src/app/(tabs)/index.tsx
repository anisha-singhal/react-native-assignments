import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar, { FLOATING_CART_SPACE } from '@/components/FloatingCartBar';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import { supabase } from '../../../utils/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load categories once when Home mounts.
  useEffect(() => {
    if (!supabase) {
      setError('Supabase is not configured. Copy .env.example to .env and fill in your project URL and publishable key.');
      setLoading(false);
      return;
    }
    let active = true; // set to false on unmount so a late response cannot update a gone screen
    supabase
      .from('category')
      .select('id,name,image')
      .order('id')
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setError(`Could not load categories: ${error.message}`);
        } else {
          // Database ids are numbers; routes use strings.
          setCategories((data ?? []).map((row) => ({ ...row, id: String(row.id) })));
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Navigation happens inside the press callback, so it only runs when a card is tapped.
  const handleCategoryPress = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER: brand on the left, campus badge on the right */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandBox}>
            <Text style={styles.brand}>CAMPUSSTORE</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>
          <Pressable
            style={styles.badge}
            onPress={() => router.push('/profile')}
            accessibilityRole="button"
            accessibilityLabel="Open account"
          >
            <Text style={styles.badgeText}>👤</Text>
          </Pressable>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={styles.locationText}>North Campus · Hostel Block C</Text>
        </View>
      </View>

      {/* SEARCH: controlled input; we only preview the query, no filtering yet */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search notebooks, snacks, bottles..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search CampusStore"
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => setSearchQuery('')}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>
      {searchQuery.trim().length > 0 && (
        <Text style={styles.searchPreview}>Searching for: {searchQuery.trim()}</Text>
      )}

      {/* SCROLLABLE CONTENT */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          totalItems > 0 && { paddingBottom: FLOATING_CART_SPACE },
        ]}
      >
        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <Text style={styles.sectionText}>
          Everything a student needs between lectures: stationery for notes,
          snacks for late-night study sessions, bottles for the walk across
          campus, and essentials for your hostel room.
        </Text>

        {loading && <Text style={styles.status}>Loading categories...</Text>}
        {!loading && error !== '' && <Text style={[styles.status, styles.error]}>{error}</Text>}
        {!loading && error === '' && categories.length === 0 && (
          <Text style={styles.status}>No categories yet. Check back soon.</Text>
        )}

        <View style={styles.grid}>
          {categories.map((category) => (
            <View key={category.id} style={styles.gridCell}>
              <CategoryCard category={category} onPress={handleCategoryPress} />
            </View>
          ))}
        </View>
      </ScrollView>
      <FloatingCartBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandBox: {
    flex: 1,
  },
  brand: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#FBBF24',
  },
  tagline: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  badgeText: {
    fontSize: 22,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  locationIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: '#DBEAFE',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    height: 50,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
  },
  clearButton: {
    padding: 8,
  },
  clearText: {
    fontSize: 16,
    color: '#64748B',
  },
  searchPreview: {
    marginHorizontal: 20,
    marginTop: 10,
    fontSize: 14,
    color: '#475569',
  },
  scrollContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#475569',
    marginBottom: 12,
  },
  status: {
    fontSize: 15,
    color: '#475569',
    paddingVertical: 12,
  },
  error: {
    color: '#B91C1C',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    rowGap: 12,
  },
  gridCell: {
    width: '33.333%',
    paddingHorizontal: 6,
  },
});
