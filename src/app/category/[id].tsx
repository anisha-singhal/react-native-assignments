import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FloatingCartBar, { FLOATING_CART_SPACE } from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase } from '../../../utils/supabase';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { totalItems } = useCart();

  const [category, setCategory] = useState<Category | null>(null);
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Runs on mount and again whenever the route id changes.
  useEffect(() => {
    let active = true; // false after cleanup, so an old response cannot overwrite a newer one

    // Clear the previous category's data first so it never flashes on the new screen.
    setCategory(null);
    setCategoryProducts([]);
    setError('');
    setLoading(true);

    async function load() {
      if (!supabase) {
        setError('Supabase is not configured. Copy .env.example to .env and fill in your project URL and publishable key.');
        setLoading(false);
        return;
      }
      // ids are bigint in the database; anything else cannot exist, so skip the request.
      if (!/^\d+$/.test(id ?? '')) {
        setLoading(false);
        return;
      }

      // The two queries do not depend on each other, so run them in parallel.
      const [categoryResult, productsResult] = await Promise.all([
        supabase.from('category').select('id,name,image').eq('id', id).maybeSingle(),
        supabase
          .from('products')
          .select('id,name,image,category_id,quantity,price')
          .eq('category_id', id)
          .order('id'),
      ]);
      if (!active) return;

      const failed = categoryResult.error ?? productsResult.error;
      if (failed) {
        setError(`Could not load this category: ${failed.message}`);
      } else {
        const row = categoryResult.data; // maybeSingle: one row or null, never an array
        setCategory(row ? { ...row, id: String(row.id) } : null);
        setCategoryProducts(
          (productsResult.data ?? []).map((item) => ({
            ...item,
            id: String(item.id),
            category_id: String(item.category_id),
            price: Number(item.price), // numeric columns can arrive as strings
          })),
        );
      }
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  // Layout-only filler: with an odd count, a null cell keeps the last card at half width.
  // It is never shown as a product and is not counted.
  const gridItems: (Product | null)[] =
    categoryProducts.length % 2 === 1 ? [...categoryProducts, null] : categoryProducts;

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Loading...' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#1E3A8A" />
          <Text style={styles.message}>Loading products...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <Text style={styles.bigIcon}>⚠️</Text>
          <Text style={styles.heading}>Something went wrong</Text>
          <Text style={[styles.message, styles.errorText]}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <Text style={styles.bigIcon}>🧭</Text>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.message}>No category exists with ID: {id ?? 'unknown'}</Text>
          <Pressable
            style={styles.homeButton}
            onPress={() => router.replace('/')}
            accessibilityRole="button"
            accessibilityLabel="Go to Home"
          >
            <Text style={styles.homeButtonText}>Go to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category.name }} />
      <FlatList
        data={gridItems}
        keyExtractor={(item) => item?.id ?? 'layout-filler'}
        numColumns={2}
        columnWrapperStyle={styles.row}
        // Leave room so the floating bar never covers the last row.
        contentContainerStyle={[
          styles.listContent,
          totalItems > 0 && { paddingBottom: FLOATING_CART_SPACE },
        ]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>{category.name}</Text>
            <Text style={styles.count}>
              {categoryProducts.length} {categoryProducts.length === 1 ? 'product' : 'products'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cell}>
            {item && <ProductCard product={item} />}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.bigIcon}>📦</Text>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.message}>
              {category.name} has no products right now. Check back soon.
            </Text>
          </View>
        }
      />
      <FloatingCartBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  count: {
    fontSize: 15,
    color: '#475569',
    marginTop: 4,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  cell: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
    padding: 24,
  },
  bigIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  message: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
  },
  errorText: {
    color: '#B91C1C',
  },
  homeButton: {
    marginTop: 20,
    backgroundColor: '#1E3A8A',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  homeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
