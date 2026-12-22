import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Pure functions: they never change the array they receive, they return a new one.
// The provider calls them inside functional setState updates; scripts/cart-logic.test.mjs tests them.

export function addProduct(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);
  if (existing) {
    // Also store the product passed in: it is the latest copy from the database, so a changed
    // price is used for the whole row instead of the stale price from the first ADD (A15 fix).
    return items.map((item) =>
      item.product.id === product.id ? { product, count: item.count + 1 } : item,
    );
  }
  return [...items, { product, count: 1 }];
}

export function getCount(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}

// Count - 1; a row that reaches 0 is removed (no invisible zero rows). Unknown id: nothing changes.
export function decrementProduct(items: CartItem[], productId: string): CartItem[] {
  return items
    .map((item) => (item.product.id === productId ? { ...item, count: item.count - 1 } : item))
    .filter((item) => item.count > 0);
}

// Drop the whole row for one product; every other row is kept as it is.
export function removeProduct(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

// Totals are always calculated from the items, never stored separately, so they cannot drift.
export function getTotalItems(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.count, 0);
}

export function getTotalAmount(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.product.price * item.count, 0);
}
