import { CheckCircle2, PackageSearch } from 'lucide-react';
import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { OrderStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trackCustomerOrder } from '@/services/order.api';
import { OrderStatus, PublicOrderTrackingDto } from '@/types/order';
import { getApiErrorMessage } from '@/utils/error';
import { formatINR } from '@/utils/formatCurrency';

const TIMELINE_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'pending', label: 'Order Placed' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'preparing', label: 'Preparing Gift' },
  { status: 'out_for_delivery', label: 'Out for Delivery' },
  { status: 'delivered', label: 'Delivered' },
];

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = React.useState(searchParams.get('orderNumber') || '');
  const [phone, setPhone] = React.useState('');
  const [order, setOrder] = React.useState<PublicOrderTrackingDto | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const found = await trackCustomerOrder(orderNumber.trim(), phone.trim());
      setOrder(found);
    } catch (err) {
      setOrder(null);
      setError(getApiErrorMessage(err, 'Could not find a matching order.'));
    } finally {
      setIsLoading(false);
    }
  };

  const currentStepIdx = order
    ? TIMELINE_STEPS.findIndex((s) => s.status === order.status)
    : -1;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-sand-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
          Live Status
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-cocoa">
          Enter your Order ID and the 10-digit mobile number used during checkout.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="mt-8 grid gap-4 rounded-2xl border border-sand-border bg-ivory p-6 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-5">
          <label htmlFor="tr-id" className="mb-1.5 block text-sm font-medium text-espresso">
            Order ID
          </label>
          <Input
            id="tr-id"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="GM-2026-123456"
          />
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="tr-phone" className="mb-1.5 block text-sm font-medium text-espresso">
            Mobile Number
          </label>
          <Input
            id="tr-phone"
            type="tel"
            required
            pattern="[6-9][0-9]{9}"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="9876543210"
          />
        </div>

        <div className="sm:col-span-3">
          <Button type="submit" disabled={isLoading} className="w-full">
            <PackageSearch className="h-4 w-4" aria-hidden="true" />
            {isLoading ? 'Checking...' : 'Track'}
          </Button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-terracotta">
          {error}
        </p>
      )}

      {order && (
        <div className="mt-8 rounded-2xl border border-sand-border bg-ivory p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-border pb-4">
            <div>
              <p className="text-xs text-cocoa">Order ID</p>
              <h2 className="font-serif text-2xl font-semibold tabular-nums text-espresso">
                {order.orderNumber}
              </h2>
              <p className="mt-0.5 text-xs text-cocoa">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          {order.status !== 'cancelled' && (
            <ol className="mt-6 grid gap-3 sm:grid-cols-5">
              {TIMELINE_STEPS.map((step, idx) => {
                const completed = idx <= currentStepIdx;
                return (
                  <li
                    key={step.status}
                    className={`flex items-center gap-2 rounded-lg border p-3 text-xs font-medium sm:flex-col sm:text-center ${
                      completed
                        ? 'border-sage/40 bg-sage/10 text-espresso'
                        : 'border-sand-border bg-cream text-cocoa'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${completed ? 'text-sage' : 'text-cocoa/40'}`}
                      aria-hidden="true"
                    />
                    <span>{step.label}</span>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="mt-6 border-t border-sand-border pt-4">
            <h3 className="text-sm font-semibold text-espresso">Items</h3>
            <ul className="mt-2 space-y-2.5 text-sm text-cocoa">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {item.imageSnapshot && (
                      <img
                        src={item.imageSnapshot}
                        alt={item.nameSnapshot}
                        className="h-10 w-10 rounded-md object-cover bg-sand"
                      />
                    )}
                    <span>
                      {item.nameSnapshot} × {item.quantity}
                    </span>
                  </div>
                  <span className="font-medium tabular-nums text-espresso">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-sand-border pt-3 text-xs text-cocoa">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charge</span>
                <span className="tabular-nums">
                  {order.deliveryCharge === 0 ? 'Free' : formatINR(order.deliveryCharge)}
                </span>
              </div>
            </div>
            <div className="mt-2 flex justify-between border-t border-sand-border pt-2.5 text-sm font-semibold text-espresso">
              <span>COD Total</span>
              <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
