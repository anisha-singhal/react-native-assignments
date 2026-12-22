import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import {
  addProduct,
  decrementProduct,
  getCount,
  getTotalAmount,
  getTotalItems,
  removeProduct,
} from './cart-logic';

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  getProductCount: (productId: string) => number;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalAmount: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

// Mounted once around the root Stack, so every screen shares the same basket.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional update: always builds on the latest state, even for rapid taps.
  const addToCart = (product: Product) => setCartItems((prev) => addProduct(prev, product));
  const decrementQuantity = (productId: string) =>
    setCartItems((prev) => decrementProduct(prev, productId));
  const removeFromCart = (productId: string) =>
    setCartItems((prev) => removeProduct(prev, productId));
  const clearCart = () => setCartItems([]);
  const getProductCount = (productId: string) => getCount(cartItems, productId);
  // Derived on every render from cartItems: no second useState for totals.
  const totalItems = getTotalItems(cartItems);
  const totalAmount = getTotalAmount(cartItems);

  return (
    <CartContext.Provider value={{
        cartItems,
        addToCart,
        decrementQuantity,
        getProductCount,
        removeFromCart,
        clearCart,
        totalItems,
        totalAmount,
      }}>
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
