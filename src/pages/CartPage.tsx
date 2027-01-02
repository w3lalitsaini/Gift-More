import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { useCart } from '@/features/cart/CartContext';
import { calculateDeliveryCharge, formatINR } from '@/utils/formatCurrency';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, syncCartWithServer } = useCart();
  const { settings } = useStoreSettings();
  const [syncNotice, setSyncNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    void syncCartWithServer().then((notice) => {
      if (notice) setSyncNotice(notice);
    });
    // Run once on mount to sync live prices/stock
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deliveryCharge = calculateDeliveryCharge(subtotal, settings);
  const estimatedTotal = subtotal + deliveryCharge;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-sand-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
          Your Selection
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Shopping Bag
        </h1>
      </div>

      {syncNotice && (
        <div role="status" className="mt-4 rounded-xl border border-gold/50 bg-ivory px-4 py-3 text-sm text-espresso">
          {syncNotice}
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={ShoppingBag}
            title="Your gift bag is empty"
            description="Browse our collection to find something thoughtful for someone special."
            action={
              <Link to="/shop">
                <Button size="lg">Shop Gifts</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 rounded-xl border border-sand-border bg-ivory p-4 shadow-card"
              >
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-sand">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        to={`/product/${item.slug}`}
                        className="text-base font-semibold text-espresso hover:text-rose-dark"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-sm tabular-nums text-cocoa">
                        {formatINR(item.unitPrice)} each
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-cocoa hover:bg-sand hover:text-terracotta"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {item.customizationValues && Object.keys(item.customizationValues).length > 0 && (
                    <div className="mt-2 rounded-lg bg-sand/50 px-3 py-2 text-xs text-cocoa">
                      {Object.entries(item.customizationValues).map(([k, v]) => (
                        <p key={k}>
                          <span className="font-medium text-espresso">{k}:</span> {v}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-sand-border bg-cream">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="flex h-10 w-10 items-center justify-center text-espresso"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={item.quantity >= item.maxStock}
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="flex h-10 w-10 items-center justify-center text-espresso disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="text-base font-semibold tabular-nums text-espresso">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-sand-border bg-ivory p-6 shadow-card">
              <h2 className="font-serif text-2xl font-semibold text-espresso">Order Summary</h2>
              <dl className="mt-4 space-y-3 border-b border-sand-border pb-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-cocoa">Subtotal</dt>
                  <dd className="font-medium tabular-nums text-espresso">{formatINR(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-cocoa">Delivery</dt>
                  <dd className="font-medium tabular-nums text-espresso">
                    {deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex justify-between text-base font-semibold">
                <span>Total (COD)</span>
                <span className="tabular-nums text-espresso">{formatINR(estimatedTotal)}</span>
              </div>

              <Link to="/checkout" className="mt-6 block">
                <Button size="lg" className="w-full">
                  Proceed to COD Checkout
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
