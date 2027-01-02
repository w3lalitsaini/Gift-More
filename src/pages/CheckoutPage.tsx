import { ShieldCheck, ShoppingBag } from 'lucide-react';
import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/features/cart/CartContext';
import { createCodOrder } from '@/services/order.api';
import { getApiErrorMessage } from '@/utils/error';
import { calculateDeliveryCharge, formatINR } from '@/utils/formatCurrency';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, isSyncing, clearCart, syncCartWithServer } = useCart();
  const { settings } = useStoreSettings();

  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [whatsapp, setWhatsapp] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [line1, setLine1] = React.useState('');
  const [landmark, setLandmark] = React.useState('');
  const [city, setCity] = React.useState('Ranoli');
  const [state, setState] = React.useState('Rajasthan');
  const [pincode, setPincode] = React.useState('');
  const [customerNote, setCustomerNote] = React.useState('');
  const [syncNotice, setSyncNotice] = React.useState<string | null>(null);
  const idempotencyKeyRef = React.useRef<string>(
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void syncCartWithServer().then((notice) => {
      if (notice) setSyncNotice(notice);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!settings.isStoreOpen || !settings.codEnabled) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Checkout is temporarily paused"
          description={
            !settings.isStoreOpen
              ? 'Our store is currently paused for new online orders. Please reach out on WhatsApp to place your order.'
              : 'Cash on Delivery is currently disabled. Please contact us on WhatsApp.'
          }
          action={
            <a
              href={buildWhatsAppInquiryUrl(
                'Hello Gift & more! I would like to place an order.',
                settings.whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="whatsapp">Order via WhatsApp</Button>
            </a>
          }
        />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Add a gift to your bag before proceeding to Cash on Delivery checkout."
          action={
            <Link to="/shop">
              <Button>Browse Gifts</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const deliveryCharge = calculateDeliveryCharge(subtotal, settings);
  const totalAmount = subtotal + deliveryCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await createCodOrder({
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          whatsapp: whatsapp.trim() || undefined,
          email: email.trim() || undefined,
        },
        shippingAddress: {
          line1: line1.trim(),
          landmark: landmark.trim() || undefined,
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
        },
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          customizationValues: item.customizationValues,
        })),
        customerNote: customerNote.trim() || undefined,
        idempotencyKey: idempotencyKeyRef.current,
      });

      sessionStorage.setItem('giftmore_last_order', JSON.stringify(result));
      clearCart();
      navigate('/order-confirmation', { state: result, replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not place your order. Please verify your details.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:px-8 lg:pb-14">
      <div className="border-b border-sand-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
          Cash on Delivery
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Checkout
        </h1>
      </div>

      {syncNotice && (
        <div role="status" className="mt-4 rounded-xl border border-gold/50 bg-ivory px-4 py-3 text-sm text-espresso">
          {syncNotice}
        </div>
      )}

      <form id="checkout-form" onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-sand-border bg-ivory p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso">Customer Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name" className="mb-1.5 block text-sm font-medium text-espresso">
                  Full Name <span className="text-terracotta">*</span>
                </label>
                <Input
                  id="co-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Recipient or buyer name"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="mb-1.5 block text-sm font-medium text-espresso">
                  Mobile Number <span className="text-terracotta">*</span>
                </label>
                <Input
                  id="co-phone"
                  type="tel"
                  required
                  pattern="[6-9][0-9]{9}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                />
              </div>
              <div>
                <label htmlFor="co-wa" className="mb-1.5 block text-sm font-medium text-espresso">
                  WhatsApp Number (optional)
                </label>
                <Input
                  id="co-wa"
                  type="tel"
                  pattern="[6-9][0-9]{9}"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Same as mobile if blank"
                />
              </div>
              <div>
                <label htmlFor="co-email" className="mb-1.5 block text-sm font-medium text-espresso">
                  Email (optional)
                </label>
                <Input
                  id="co-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-sand-border bg-ivory p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso">Delivery Address</h2>
            <div>
              <label htmlFor="co-line1" className="mb-1.5 block text-sm font-medium text-espresso">
                House / Street / Market <span className="text-terracotta">*</span>
              </label>
              <Input
                id="co-line1"
                required
                minLength={5}
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="House no., street, locality"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-landmark" className="mb-1.5 block text-sm font-medium text-espresso">
                  Landmark (optional)
                </label>
                <Input
                  id="co-landmark"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near temple, market, etc."
                />
              </div>
              <div>
                <label htmlFor="co-city" className="mb-1.5 block text-sm font-medium text-espresso">
                  City / Town <span className="text-terracotta">*</span>
                </label>
                <Input
                  id="co-city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="co-state" className="mb-1.5 block text-sm font-medium text-espresso">
                  State <span className="text-terracotta">*</span>
                </label>
                <Input
                  id="co-state"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="co-pin" className="mb-1.5 block text-sm font-medium text-espresso">
                  Pincode <span className="text-terracotta">*</span>
                </label>
                <Input
                  id="co-pin"
                  required
                  pattern="[0-9]{6}"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="332403"
                />
              </div>
            </div>

            <div>
              <label htmlFor="co-note" className="mb-1.5 block text-sm font-medium text-espresso">
                Gift Note / Delivery Instructions (optional)
              </label>
              <textarea
                id="co-note"
                rows={2}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Any wrapping or delivery timing preference..."
                className="w-full rounded-lg border border-sand-border bg-ivory px-3.5 py-2 text-sm text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
              />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-sand-border bg-ivory p-6 shadow-card">
            <h2 className="font-serif text-2xl font-semibold text-espresso">Order Summary</h2>

            <ul className="mt-4 divide-y divide-sand-border">
              {items.map((item) => (
                <li key={item.key} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-espresso">
                      {item.name} <span className="text-cocoa">× {item.quantity}</span>
                    </p>
                    {item.customizationValues && (
                      <p className="mt-0.5 text-xs text-cocoa">
                        {Object.entries(item.customizationValues)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(' • ')}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-medium tabular-nums text-espresso">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-sand-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-cocoa">Subtotal</dt>
                <dd className="tabular-nums text-espresso">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa">Delivery Charge</dt>
                <dd className="tabular-nums text-espresso">
                  {deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand-border pt-3 text-base font-semibold">
                <dt>Payable on Delivery (COD)</dt>
                <dd className="tabular-nums text-espresso">{formatINR(totalAmount)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-sand/60 px-3 py-2.5 text-xs text-espresso">
              <ShieldCheck className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
              <span>Cash on Delivery only. Final totals are verified by our server.</span>
            </div>

            {error && (
              <p role="alert" className="mt-4 text-sm font-medium text-terracotta">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting || isSyncing} className="mt-5 w-full">
              {isSyncing
                ? 'Verifying Cart Prices...'
                : isSubmitting
                  ? 'Placing Order...'
                  : 'Place Cash on Delivery Order'}
            </Button>
          </div>
        </aside>
      </form>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-sand-border bg-ivory/95 px-4 py-3 lg:hidden">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-cocoa">COD Total</p>
          <p className="text-base font-semibold tabular-nums text-espresso">
            {formatINR(totalAmount)}
          </p>
        </div>
        <Button type="submit" form="checkout-form" disabled={isSubmitting || isSyncing}>
          {isSyncing ? 'Syncing...' : isSubmitting ? 'Placing...' : 'Place COD Order'}
        </Button>
      </div>
    </section>
  );
}
