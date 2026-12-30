import { ChevronDown } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/formatCurrency';

export default function FaqPage() {
  const { settings } = useStoreSettings();
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const faqs = [
    {
      q: 'What payment methods do you accept?',
      a: 'We currently accept Cash on Delivery (COD) only. You pay when your gift is delivered—no online card or UPI payment is required.',
    },
    {
      q: 'How much is the delivery charge?',
      a: `Standard delivery is ${formatINR(settings.deliveryCharge)}. Orders of ${formatINR(settings.freeDeliveryThreshold)} or above qualify for free delivery.`,
    },
    {
      q: 'How do I confirm my order on WhatsApp?',
      a: 'Right after placing your order on our website, you will see a "Confirm Order on WhatsApp" button with your Order ID and full item summary pre-filled.',
    },
    {
      q: 'What does "Price on Request" mean?',
      a: 'Some bespoke or heavily customized gifts depend on size, materials, or design complexity. You can request a quote directly on WhatsApp or through the Customize a Gift page.',
    },
    {
      q: 'How can I track my order?',
      a: 'Visit the Track Order page and enter your Order ID (e.g., GM-2026-123456) along with the 10-digit mobile number used at checkout.',
    },
  ];

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-sand-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
          Help Center
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="mt-8 space-y-3">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="rounded-xl border border-sand-border bg-ivory overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-espresso sm:text-base"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-cocoa transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="border-t border-sand-border px-5 py-4 text-sm leading-relaxed text-cocoa">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand-border bg-sand/50 p-6">
        <p className="text-sm font-medium text-espresso">Still have questions?</p>
        <Link to="/contact">
          <Button variant="outline">Contact Us</Button>
        </Link>
      </div>
    </section>
  );
}
