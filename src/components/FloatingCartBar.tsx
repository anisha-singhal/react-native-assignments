import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';

// Height the screens reserve under their content while the bar is visible.
export const FLOATING_CART_SPACE = 88;

export default function FloatingCartBar() {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();

  if (totalItems === 0) return null;

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
        onPress={() => router.push('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${totalItems} ${totalItems === 1 ? 'item' : 'items'}, total ₹${totalAmount.toFixed(2)}`}
      >
        <View>
          <Text style={styles.items}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Text>
          <Text style={styles.amount}>₹{totalAmount.toFixed(2)}</Text>
        </View>
        <Text style={styles.cta}>View Cart ›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#15803D',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  pressed: {
    opacity: 0.85,
  },
  items: {
    color: '#DCFCE7',
    fontSize: 13,
    fontWeight: '600',
  },
  amount: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  cta: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
