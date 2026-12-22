import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  // Read straight from the shared cart; no local count state, so every screen agrees.
  const count = getProductCount(product.id);

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} accessibilityIgnoresInvertColors />
      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.quantity}>{product.quantity}</Text>
      <View style={styles.footer}>
        <Text style={styles.price}>₹{product.price}</Text>
        {count === 0 ? (
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            onPress={() => addToCart(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}
          >
            <Text style={styles.addText}>ADD</Text>
          </Pressable>
        ) : (
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepButton}
              onPress={() => decrementQuantity(product.id)}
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
              onPress={() => addToCart(product)}
              accessibilityRole="button"
              accessibilityLabel={`Add one more ${product.name}`}
              hitSlop={6}
            >
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  name: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    minHeight: 36,
  },
  quantity: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  price: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0F172A',
    flexShrink: 1,
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: '#1E3A8A',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  pressed: {
    opacity: 0.7,
  },
  addText: {
    color: '#1E3A8A',
    fontWeight: 'bold',
    fontSize: 13,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderRadius: 8,
  },
  stepButton: {
    paddingHorizontal: 9,
    paddingVertical: 6,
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
});
