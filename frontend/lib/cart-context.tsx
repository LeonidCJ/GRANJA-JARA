'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { CartItem, SavedGuestOrderRef } from '@/lib/types';

const CART_STORAGE_KEY = 'gj_cart_v1';
const ORDERS_STORAGE_KEY = 'gj_my_orders_v1';

interface AddToCartInput {
  productId: string;
  name: string;
  variantLabel?: string;
  unitLabel: string;
  unitPrice: number | null;
  quantity?: number;
  image: string | null;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  estimatedTotal: number | null;
  hasQuotedItems: boolean;
  isOpen: boolean;
  recentOrders: SavedGuestOrderRef[];
  openCart: () => void;
  closeCart: () => void;
  addItem: (input: AddToCartInput) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  syncPrices: (priceByProductId: Record<string, number | null>) => void;
  clearCart: () => void;
  saveGuestOrderRef: (ref: SavedGuestOrderRef) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<SavedGuestOrderRef[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) {
          const parsed = JSON.parse(savedCart) as CartItem[];
          if (Array.isArray(parsed)) setItems(parsed);
        }
        const savedOrders = window.localStorage.getItem(ORDERS_STORAGE_KEY);
        if (savedOrders) {
          const parsedOrders = JSON.parse(savedOrders) as SavedGuestOrderRef[];
          if (Array.isArray(parsedOrders)) setRecentOrders(parsedOrders);
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((input: AddToCartInput) => {
    const variant = input.variantLabel?.trim() ?? '';
    const key = variant ? `${input.productId}::${variant}` : input.productId;
    const qtyToAdd = Math.max(1, input.quantity ?? 1);

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(300, i.quantity + qtyToAdd), unitPrice: input.unitPrice }
            : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: input.productId,
          name: input.name,
          variantLabel: variant,
          unitLabel: input.unitLabel,
          unitPrice: input.unitPrice,
          quantity: qtyToAdd,
          image: input.image,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(300, quantity) } : i))
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const syncPrices = useCallback((priceByProductId: Record<string, number | null>) => {
    setItems((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        if (!(item.productId in priceByProductId)) return item;
        const livePrice = priceByProductId[item.productId];
        if (item.unitPrice === livePrice) return item;
        changed = true;
        return { ...item, unitPrice: livePrice };
      });
      return changed ? next : prev;
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const saveGuestOrderRef = useCallback((ref: SavedGuestOrderRef) => {
    setRecentOrders((prev) => {
      const next = [ref, ...prev.filter((o) => o.code !== ref.code)].slice(0, 8);
      try {
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const hasQuotedItems = items.some((item) => item.unitPrice === null);
  const estimatedTotal =
    items.length > 0 && !hasQuotedItems
      ? items.reduce((sum, item) => sum + (item.unitPrice ?? 0) * item.quantity, 0)
      : null;

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        estimatedTotal,
        hasQuotedItems,
        isOpen,
        recentOrders,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        syncPrices,
        clearCart,
        saveGuestOrderRef,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart debe utilizarse dentro de CartProvider.');
  }
  return ctx;
}
