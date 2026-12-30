import { Gift, Heart, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { Button } from '@/components/ui/button';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export default function AboutPage() {
  const { settings } = useStoreSettings();

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-sand-border pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
          Our Story
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
          About Gift &amp; more
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-cocoa">
          Rooted in Nemji Market, Ranoli, Sikar, <strong className="font-medium text-espresso">Gift &amp; more</strong> is a physical gift boutique dedicated to helping you celebrate life&apos;s milestones—big and small—with warmth and personal care.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-sand-border bg-ivory p-6">
          <Gift className="h-5 w-5 text-rose-dark" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-espresso">
            Thoughtful Curation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-cocoa">
            From everyday surprises to wedding and anniversary keepsakes, every item is handpicked for quality and presentation.
          </p>
        </div>

        <div className="rounded-2xl border border-sand-border bg-ivory p-6">
          <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-espresso">
            Personal Touch
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-cocoa">
            We specialize in customized gifts—names, dates, custom hampers, and bespoke requests crafted to your occasion.
          </p>
        </div>

        <div className="rounded-2xl border border-sand-border bg-ivory p-6">
          <Heart className="h-5 w-5 text-rose-dark" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-espresso">
            Local Trust
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-cocoa">
            Order online with Cash on Delivery and communicate directly with our shop team on WhatsApp for complete peace of mind.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-2xl border border-sand-border bg-sand/50 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-espresso">
            <MapPin className="h-4 w-4 text-rose-dark" aria-hidden="true" />
            {settings.address}
          </p>
          <p className="mt-1 text-sm text-cocoa">
            Drop by our store or reach out anytime on WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/shop">
            <Button>Explore Gifts</Button>
          </Link>
          <a
            href={buildWhatsAppInquiryUrl('Hello Gift & more!', settings.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="whatsapp">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Us
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
}
