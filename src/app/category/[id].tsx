import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';
import { showAlert } from '@/utils/alert';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  // find: exactly one category (or undefined). filter: every product linked to it.
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  // Layout-only filler: with an odd count, a null cell keeps the last card at half width.
  // It is never shown as a product and is not counted.
  const gridItems: (Product | null)[] =
    categoryProducts.length % 2 === 1 ? [...categoryProducts, null] : categoryProducts;

  const handleAdd = (product: Product) => {
    showAlert('Coming soon', `Cart for ${product.name} is coming soon!`);
  };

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
        contentContainerStyle={styles.listContent}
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
            {item && <ProductCard product={item} onAdd={handleAdd} />}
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
