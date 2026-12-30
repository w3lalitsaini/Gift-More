import { ExternalLink, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { Button } from '@/components/ui/button';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export default function ContactPage() {
  const { settings } = useStoreSettings();

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-sand-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
          Get in Touch
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-cocoa">
          Questions about an order, bulk gifting, or custom designs? We&apos;re happy to help.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-sand-border bg-ivory p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-espresso">Store Details</h2>

          <div className="flex items-start gap-3 text-sm">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-rose-dark" aria-hidden="true" />
            <div>
              <p className="font-semibold text-espresso">Physical Store</p>
              <p className="mt-0.5 text-cocoa">{settings.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-sage" aria-hidden="true" />
            <div>
              <p className="font-semibold text-espresso">WhatsApp</p>
              <p className="mt-0.5 text-cocoa">{settings.whatsappNumber}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={buildWhatsAppInquiryUrl(
                'Hello Gift & more! I have a question.',
                settings.whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="whatsapp">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </Button>
            </a>
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Instagram
              </Button>
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-sand-border bg-ivory p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-2xl font-semibold text-espresso">
              Looking for a Custom Gift?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-cocoa">
              If you want to send a reference image, specify a budget, or plan a personalized hamper, use our Customize a Gift form and we&apos;ll reply with a quote.
            </p>
          </div>
          <div className="mt-6">
            <Link to="/customize">
              <Button size="lg">Open Customize a Gift</Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
