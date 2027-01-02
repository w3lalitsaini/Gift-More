import { Check, CheckCircle2, Copy, MessageCircle, PackageSearch } from 'lucide-react';
import * as React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { CreateOrderResult } from '@/types/order';
import { formatINR } from '@/utils/formatCurrency';

export default function OrderConfirmationPage() {
  const location = useLocation();
  const [copied, setCopied] = React.useState(false);

  const result = React.useMemo<CreateOrderResult | null>(() => {
    if (location.state && (location.state as CreateOrderResult).order) {
      return location.state as CreateOrderResult;
    }
    try {
      const saved = sessionStorage.getItem('giftmore_last_order');
      return saved ? (JSON.parse(saved) as CreateOrderResult) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  if (!result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={PackageSearch}
          title="No recent order found"
          description="You can track an existing order using your Order ID and phone number."
          action={
            <Link to="/track-order">
              <Button>Track Order</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { order, whatsappUrl } = result;

  const copyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-sand-border bg-ivory p-6 sm:p-8 shadow-card">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage/15 text-sage">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
            Thank You for Your Order
          </h1>
          <p className="mt-2 text-sm text-cocoa">
            Your Cash on Delivery order has been placed with Gift &amp; more.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-sand-border bg-cream px-4 py-2">
            <span className="text-xs uppercase tracking-wider text-cocoa">Order ID:</span>
            <strong className="text-sm font-semibold tabular-nums text-espresso">
              {order.orderNumber}
            </strong>
            <button
              type="button"
              onClick={copyOrderNumber}
              aria-label="Copy order number"
              className="text-cocoa hover:text-espresso"
            >
              {copied ? <Check className="h-4 w-4 text-sage" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-sand-border pt-6">
          <h2 className="font-serif text-xl font-semibold text-espresso">Order Details</h2>
          <ul className="mt-3 divide-y divide-sand-border text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="py-2.5">
                <div className="flex justify-between">
                  <span>
                    {item.nameSnapshot} × {item.quantity}
                  </span>
                  <span className="font-medium tabular-nums">{formatINR(item.lineTotal)}</span>
                </div>
                {item.customizationValues && Object.keys(item.customizationValues).length > 0 && (
                  <p className="mt-1 text-xs text-cocoa">
                    {Object.entries(item.customizationValues)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(' • ')}
                  </p>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between border-t border-sand-border pt-3 text-base font-semibold">
            <span>Total Payable on Delivery (COD)</span>
            <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="whatsapp" size="lg">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Confirm Order on WhatsApp
            </Button>
          </a>
          <Link to={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}>
            <Button variant="outline" size="lg">
              Track Order
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
