import { MessageCircle } from 'lucide-react';
import * as React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { CartDrawer } from '@/features/cart/CartDrawer';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function StorefrontLayout() {
  const { pathname } = useLocation();
  const { settings } = useStoreSettings();

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  const whatsappHref = buildWhatsAppInquiryUrl(
    'Hello Gift & more! I need help choosing a gift.',
    settings.whatsappNumber
  );

  return (
    <div className="flex min-h-screen flex-col bg-cream text-espresso">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-rose-dark focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <CartDrawer />

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Gift & more"
        className="fixed bottom-20 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-sage text-white shadow-drawer transition-transform hover:scale-105 lg:bottom-6 lg:right-6"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>
    </div>
  );
}
