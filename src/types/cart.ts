import type { Product } from './product';

// count = how many the shopper selected. product.quantity is the pack size ("750 ml"). Different things.
export type CartItem = {
  product: Product;
  count: number;
};
