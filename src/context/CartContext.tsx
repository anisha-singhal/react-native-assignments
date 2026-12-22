import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import { addProduct, decrementProduct, getCount } from './cart-logic';

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

// Mounted once around the root Stack, so every screen shares the same basket.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional update: always builds on the latest state, even for rapid taps.
  const addToCart = (product: Product) => setCartItems((prev) => addProduct(prev, product));
  const decrementQuantity = (productId: string) =>
    setCartItems((prev) => decrementProduct(prev, productId));
  const getProductCount = (productId: string) => getCount(cartItems, productId);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, decrementQuantity, getProductCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return context;
}
