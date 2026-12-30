import * as React from 'react';
import { Product } from '@/types/product';

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image?: string;
  unitPrice: number;
  maxStock: number;
  quantity: number;
  customizationValues?: Record<string, string>;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    product: Product,
    quantity?: number,
    customizationValues?: Record<string, string>
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'giftmore_cart_v1';

const CartContext = React.createContext<CartContextValue | undefined>(undefined);

function buildCartItemKey(
  productId: string,
  customizationValues?: Record<string, string>
): string {
  if (!customizationValues || Object.keys(customizationValues).length === 0) {
    return productId;
  }
  const sorted = Object.entries(customizationValues)
    .filter(([, v]) => v.trim().length > 0)
    .sort(([a], [b]) => a.localeCompare(b));
  return `${productId}:${JSON.stringify(sorted)}`;
}

function readInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>(readInitialCart);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = React.useCallback(
    (
      product: Product,
      quantity = 1,
      customizationValues?: Record<string, string>
    ) => {
      if (product.pricingType !== 'fixed' || typeof product.price !== 'number') {
        return;
      }
      const key = buildCartItemKey(product._id, customizationValues);
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, product.stock);
          return prev.map((i) =>
            i.key === key
              ? { ...i, quantity: nextQty, unitPrice: product.price!, maxStock: product.stock }
              : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product._id,
            slug: product.slug,
            name: product.name,
            image: product.images[0]?.url,
            unitPrice: product.price!,
            maxStock: product.stock,
            quantity: Math.min(quantity, product.stock),
            customizationValues,
          },
        ];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const updateQuantity = React.useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(quantity, i.maxStock) } : i
      )
    );
  }, []);

  const removeItem = React.useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = React.useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = React.useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = React.useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const value = React.useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalItems, subtotal, isDrawerOpen, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
