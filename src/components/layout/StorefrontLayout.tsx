import { MessageCircle } from 'lucide-react';
import * as React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { InstallAppPrompt } from '@/components/pwa/InstallAppPrompt';
import { CartDrawer } from '@/features/cart/CartDrawer';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Gift & more — Make Every Gift Special | Personalized Gifts & Hampers',
    description:
      'Shop curated gifts, personalized keepsakes, photo frames, mugs, and custom gift hampers at Gift & more — Nemji Market, Ranoli, Sikar, Rajasthan. Cash on Delivery & WhatsApp ordering available.',
  },
  '/shop': {
    title: 'Shop Gifts & Hampers | Gift & more',
    description:
      'Browse all curated gifts, personalized keepsakes, and custom gift hampers with Cash on Delivery from Gift & more, Ranoli, Sikar.',
  },
  '/categories': {
    title: 'Gift Categories | Gift & more',
    description:
      'Explore gift categories at Gift & more — personalized gifts, hampers, photo frames, mugs, home decor, and occasion keepsakes.',
  },
  '/gallery': {
    title: 'Shop & Gift Gallery | Gift & more',
    description:
      'Explore all curated gifts and see our physical gift boutique at Nemji Market, Ranoli, Sikar, Rajasthan.',
  },
  '/customize': {
    title: 'Customize a Gift | Gift & more',
    description:
      'Request a bespoke personalized gift or custom hamper tailored to your occasion and budget at Gift & more.',
  },
  '/cart': {
    title: 'Your Gift Cart | Gift & more',
    description: 'Review your selected gifts and proceed to Cash on Delivery checkout at Gift & more.',
  },
  '/checkout': {
    title: 'Cash on Delivery Checkout | Gift & more',
    description: 'Complete your Gift & more order with Cash on Delivery and optional WhatsApp confirmation.',
  },
  '/track-order': {
    title: 'Track Your Order | Gift & more',
    description: 'Check live status updates for your Gift & more Cash on Delivery order.',
  },
  '/about': {
    title: 'About Gift & more | Nemji Market, Ranoli, Sikar',
    description:
      'Learn about Gift & more — your local gift boutique at Nemji Market, Ranoli, Sikar, Rajasthan offering thoughtful gifts and custom hampers.',
  },
  '/contact': {
    title: 'Contact Us | Gift & more',
    description:
      'Visit Gift & more at Nemji Market, Ranoli, Sikar or reach us on WhatsApp (+91 8233277125) and Instagram (@giftn.more).',
  },
  '/faq': {
    title: 'Frequently Asked Questions | Gift & more',
    description:
      'Answers about Cash on Delivery, gift personalization, delivery timelines, and custom hampers at Gift & more.',
  },
};

export function StorefrontLayout() {
  const { pathname } = useLocation();
  const { settings } = useStoreSettings();

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const seo = ROUTE_SEO[pathname] ?? ROUTE_SEO['/'];
    document.title = seo.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', seo.description);
    }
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
      <InstallAppPrompt />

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
