import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Cart } from '../types';
import { getCart, addToCart as apiAdd, removeFromCart as apiRemove } from '../api/cart';

interface CartContextValue {
  cart: Cart | null;
  itemCount: number;
  addToCart: (productId: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);

  const refresh = async () => {
    try {
      const res = await getCart();
      setCart(res.data);
    } catch {
      setCart(null);
    }
  };

  useEffect(() => { refresh(); }, []);

  const addToCart = async (productId: number) => {
    const res = await apiAdd(productId);
    setCart(res.data);
  };

  const removeFromCart = async (productId: number) => {
    const res = await apiRemove(productId);
    setCart(res.data);
  };

  const itemCount = cart?.products.length ?? 0;

  return (
    <CartContext.Provider value={{ cart, itemCount, addToCart, removeFromCart, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
