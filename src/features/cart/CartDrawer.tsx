import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/formatCurrency';
import { useCart } from './CartContext';

export function CartDrawer() {
  const { items, subtotal, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();
  const { settings } = useStoreSettings();

  React.useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const remainingForFreeDelivery = Math.max(0, settings.freeDeliveryThreshold - subtotal);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-espresso/40"
            onClick={closeDrawer}
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream shadow-drawer"
          >
            <div className="flex items-center justify-between border-b border-sand-border px-5 py-4">
              <h2 className="font-serif text-2xl font-semibold text-espresso">Your Gift Bag</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={closeDrawer}
                aria-label="Close cart drawer"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {items.length > 0 && settings.freeDeliveryThreshold > 0 && (
              <div className="border-b border-sand-border bg-sand/60 px-5 py-2.5 text-xs text-espresso">
                {remainingForFreeDelivery === 0 ? (
                  <span className="font-medium text-sage">
                    You unlocked free delivery on this order.
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums">{formatINR(remainingForFreeDelivery)}</strong> more for free delivery.
                  </span>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="Your gift bag is empty"
                  description="Explore our curated gifts and personalized keepsakes to get started."
                  action={
                    <Link to="/shop" onClick={closeDrawer}>
                      <Button>Browse Gifts</Button>
                    </Link>
                  }
                />
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className="flex gap-3.5 rounded-xl border border-sand-border bg-ivory p-3"
                    >
                      <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={closeDrawer}
                            className="line-clamp-2 text-sm font-semibold text-espresso hover:text-rose-dark"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa hover:bg-sand hover:text-terracotta"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {item.customizationValues &&
                          Object.keys(item.customizationValues).length > 0 && (
                            <div className="mt-1 space-y-0.5 text-xs text-cocoa">
                              {Object.entries(item.customizationValues).map(([k, v]) => (
                                <p key={k} className="truncate">
                                  <span className="font-medium">{k}:</span> {v}
                                </p>
                              ))}
                            </div>
                          )}

                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-sand-border bg-cream">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="flex h-9 w-9 items-center justify-center text-espresso hover:text-rose-dark"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                              disabled={item.quantity >= item.maxStock}
                              className="flex h-9 w-9 items-center justify-center text-espresso hover:text-rose-dark disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold tabular-nums text-espresso">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-sand-border bg-ivory px-5 py-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-cocoa">Subtotal</span>
                  <span className="text-base font-semibold tabular-nums text-espresso">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="text-xs text-cocoa">
                  Cash on Delivery (COD) • Delivery calculated at checkout
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link to="/cart" onClick={closeDrawer}>
                    <Button variant="outline" className="w-full">
                      View Bag
                    </Button>
                  </Link>
                  <Link to="/checkout" onClick={closeDrawer}>
                    <Button className="w-full">Checkout</Button>
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
