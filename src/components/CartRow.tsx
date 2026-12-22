import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { CartItem } from '@/types/cart';

type CartRowProps = {
  item: CartItem;
  onIncrease: (item: CartItem) => void;
  onDecrease: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
};

// Display only: the cart logic stays in CartProvider, the row just calls the callbacks.
export default function CartRow({ item, onIncrease, onDecrease, onRemove }: CartRowProps) {
  const { product, count } = item;
  const lineTotal = product.price * count;

  return (
    <View style={styles.row}>
      <Image source={{ uri: product.image }} style={styles.image} accessibilityIgnoresInvertColors />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.meta}>
          {product.quantity} · ₹{product.price.toFixed(2)} each
        </Text>
        <View style={styles.controls}>
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepButton}
              onPress={() => onDecrease(item)}
              accessibilityRole="button"
              accessibilityLabel={`Remove one ${product.name}`}
              hitSlop={6}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.stepCount} accessibilityLabel={`${count} ${product.name} in cart`}>
              {count}
            </Text>
            <Pressable
              style={styles.stepButton}
              onPress={() => onIncrease(item)}
              accessibilityRole="button"
              accessibilityLabel={`Add one more ${product.name}`}
              hitSlop={6}
            >
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
          <Text style={styles.lineTotal} accessibilityLabel={`Line total ${product.name} ₹${lineTotal.toFixed(2)}`}>
            ₹{lineTotal.toFixed(2)}
          </Text>
        </View>
        <Pressable
          onPress={() => onRemove(item)}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${product.name} from cart`}
          hitSlop={6}
        >
          <Text style={styles.remove}>Remove</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    gap: 12,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  meta: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderRadius: 8,
  },
  stepButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stepText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  stepCount: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    minWidth: 18,
    textAlign: 'center',
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  remove: {
    marginTop: 8,
    fontSize: 13,
    color: '#B91C1C',
    fontWeight: '600',
  },
});
