import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Pure functions: they never change the array they receive, they return a new one.
// The provider calls them inside functional setState updates; scripts/cart-logic.test.mjs tests them.

export function addProduct(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);
  if (existing) {
    return items.map((item) =>
      item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
    );
  }
  return [...items, { product, count: 1 }];
}

export function getCount(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}
