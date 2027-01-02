import { ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export function Footer() {
  const { settings } = useStoreSettings();
  const whatsappHref = buildWhatsAppInquiryUrl(
    'Hello Gift & more! I have a question about your gifts.',
    settings.whatsappNumber
  );

  return (
    <footer className="border-t border-sand-border bg-sand/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="font-serif text-2xl font-semibold text-espresso">
              {settings.storeName}
            </Link>
            <p className="text-sm text-cocoa">
              Make Every Gift Special. Handpicked gifts, personalized keepsakes, and custom hampers crafted with care.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-espresso">
              Shop
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-cocoa">
              <li>
                <Link to="/shop" className="hover:text-rose-dark">
                  All Gifts
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-rose-dark">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-rose-dark">
                  Shop &amp; Gift Gallery
                </Link>
              </li>
              <li>
                <Link to="/customize" className="hover:text-rose-dark">
                  Customize a Gift
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-rose-dark">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-espresso">
              Customer Care
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-cocoa">
              <li>
                <Link to="/about" className="hover:text-rose-dark">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-rose-dark">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-rose-dark">
                  COD &amp; Delivery FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-espresso">
              Visit Our Store
            </h3>
            <p className="flex items-start gap-2 text-sm text-cocoa">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-dark" aria-hidden="true" />
              <span>{settings.address}</span>
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-sage hover:underline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-dark hover:underline"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Instagram
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-sand-border pt-6 text-xs text-cocoa sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
          <p>Cash on Delivery (COD) Available</p>
        </div>
      </div>
    </footer>
  );
}
