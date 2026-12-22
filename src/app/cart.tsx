import { Stack, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartRow from '@/components/CartRow';
import { useCart } from '@/context/CartContext';
import { confirmAlert } from '@/utils/alert';

export default function CartScreen() {
  const router = useRouter();
  const { cartItems, addToCart, decrementQuantity, removeFromCart, clearCart, totalItems, totalAmount } =
    useCart();

  const startShopping = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const handleClear = () =>
    confirmAlert('Clear cart?', 'This removes every item from your cart.', 'Clear', clearCart);

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Your Cart' }} />
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>Add notebooks, snacks or a bottle for your next class.</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={startShopping}
            accessibilityRole="button"
            accessibilityLabel="Start Shopping"
          >
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: 'Your Cart' }} />
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.rows}>
              {cartItems.length} {cartItems.length === 1 ? 'product' : 'products'}
            </Text>
            <Pressable onPress={handleClear} accessibilityRole="button" accessibilityLabel="Clear cart" hitSlop={6}>
              <Text style={styles.clear}>Clear cart</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <CartRow
            item={item}
            onIncrease={(row) => addToCart(row.product)}
            onDecrease={(row) => decrementQuantity(row.product.id)}
            onRemove={(row) => removeFromCart(row.product.id)}
          />
        )}
      />

      {/* Footer totals come from the same provider as the floating bar and product cards. */}
      <View style={styles.footer} accessibilityLabel={`Cart total: ${totalItems} ${totalItems === 1 ? 'item' : 'items'}, ₹${totalAmount.toFixed(2)}`}>
        <Text style={styles.footerItems}>
          {totalItems} {totalItems === 1 ? 'item' : 'items'}
        </Text>
        <Text style={styles.footerTotal}>Total ₹{totalAmount.toFixed(2)}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  list: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rows: {
    fontSize: 15,
    color: '#475569',
  },
  clear: {
    fontSize: 14,
    color: '#B91C1C',
    fontWeight: '600',
  },
  separator: {
    height: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  footerItems: {
    fontSize: 15,
    color: '#475569',
  },
  footerTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyIcon: {
    fontSize: 56,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 12,
  },
  emptyText: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
  },
  primaryButton: {
    marginTop: 20,
    backgroundColor: '#1E3A8A',
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
