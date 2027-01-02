import * as React from 'react';
import { validateCartItems } from '@/services/product.api';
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
  isSyncing: boolean;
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
  syncCartWithServer: () => Promise<string | null>;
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

function isValidCartItem(candidate: unknown): candidate is CartItem {
  if (typeof candidate !== 'object' || candidate === null) return false;
  const c = candidate as Record<string, unknown>;
  return (
    typeof c.key === 'string' &&
    c.key.length > 0 &&
    typeof c.productId === 'string' &&
    /^[0-9a-fA-F]{24}$/.test(c.productId) &&
    typeof c.slug === 'string' &&
    typeof c.name === 'string' &&
    typeof c.unitPrice === 'number' &&
    Number.isFinite(c.unitPrice) &&
    c.unitPrice >= 0 &&
    typeof c.maxStock === 'number' &&
    Number.isInteger(c.maxStock) &&
    c.maxStock >= 1 &&
    typeof c.quantity === 'number' &&
    Number.isInteger(c.quantity) &&
    c.quantity >= 1 &&
    c.quantity <= 50
  );
}

function readInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCartItem);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>(readInitialCart);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [isSyncing, setIsSyncing] = React.useState(false);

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

  const syncCartWithServer = React.useCallback(async (): Promise<string | null> => {
    if (items.length === 0) return null;
    setIsSyncing(true);
    try {
      const results = await validateCartItems(
        items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      );
      const map = new Map(results.map((r) => [r.productId, r]));
      let changed = false;

      setItems((prev) => {
        const next: CartItem[] = [];
        for (const item of prev) {
          const live = map.get(item.productId);
          if (!live || !live.available || typeof live.unitPrice !== 'number' || !live.maxStock) {
            changed = true;
            continue;
          }
          const nextQty = Math.min(item.quantity, live.maxStock);
          if (
            live.unitPrice !== item.unitPrice ||
            live.maxStock !== item.maxStock ||
            nextQty !== item.quantity
          ) {
            changed = true;
          }
          next.push({
            ...item,
            name: live.name ?? item.name,
            slug: live.slug ?? item.slug,
            image: live.image ?? item.image,
            unitPrice: live.unitPrice,
            maxStock: live.maxStock,
            quantity: nextQty,
          });
        }
        return next;
      });

      return changed
        ? 'Some items in your bag were updated to reflect current prices or stock.'
        : null;
    } catch {
      return null;
    } finally {
      setIsSyncing(false);
    }
  }, [items]);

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
      isSyncing,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncCartWithServer,
    }),
    [
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      isSyncing,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncCartWithServer,
    ]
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
