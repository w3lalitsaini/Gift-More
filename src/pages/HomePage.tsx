import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cake,
  CheckCircle2,
  ExternalLink,
  Gem,
  Gift,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductCard } from '@/components/common/ProductCard';
import { ProductGridSkeleton } from '@/components/common/Skeletons';
import { Button } from '@/components/ui/button';
import { fetchPublicCategories } from '@/services/category.api';
import { fetchPublicProducts } from '@/services/product.api';
import { Category } from '@/types/category';
import { Product } from '@/types/product';
import { formatINR } from '@/utils/formatCurrency';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

const OCCASION_LINKS = [
  { label: 'Birthdays', to: '/shop?search=birthday', icon: Cake },
  { label: 'Anniversaries', to: '/shop?search=anniversary', icon: Heart },
  { label: 'Weddings', to: '/shop?search=wedding', icon: Gem },
  { label: 'Home Decor', to: '/shop?category=home-decor-lamps', icon: Home },
  { label: 'Custom Keepsakes', to: '/customize', icon: Sparkles },
];

const BUDGET_CARDS = [
  {
    title: 'Under ₹500',
    subtitle: 'Thoughtful mugs, keychains & small surprises',
    to: '/shop?budget=under-500',
  },
  {
    title: '₹500 – ₹1,000',
    subtitle: 'Photo frames, lamps & personalized keepsakes',
    to: '/shop?budget=500-1000',
  },
  {
    title: 'Above ₹1,000',
    subtitle: 'Signature hampers & celebration boxes',
    to: '/shop?budget=above-1000',
  },
  {
    title: 'Bespoke Quotes',
    subtitle: 'Custom hampers, bulk & wedding gifts',
    to: '/shop?pricingType=price_on_request',
  },
];

export default function HomePage() {
  const { settings } = useStoreSettings();
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = React.useState<Product[]>([]);
  const [latestProducts, setLatestProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadHomeData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [cats, featuredRes, latestRes] = await Promise.all([
        fetchPublicCategories(),
        fetchPublicProducts({ featured: true, limit: 8 }),
        fetchPublicProducts({ sort: 'newest', limit: 8 }),
      ]);
      setCategories(cats);
      setFeaturedProducts(
        featuredRes.items.length > 0 ? featuredRes.items : latestRes.items
      );
      setLatestProducts(latestRes.items);
    } catch {
      setError('Unable to load featured gifts right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadHomeData();
  }, [loadHomeData]);

  const heroImage =
    featuredProducts[0]?.images[0]?.url || '/images/hero-gift-box.jpg';
  const customizablePicks = latestProducts
    .filter((p) => p.isCustomizable)
    .slice(0, 4);

  return (
    <div>
      {/* Boutique Editorial Hero Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-sand-border bg-ivory shadow-card">
          <div className="grid items-center gap-6 p-4 sm:p-8 lg:grid-cols-12 lg:p-10">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
                Make Every Gift Special
              </p>
              <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.06] text-espresso sm:text-5xl lg:text-6xl">
                Special{' '}
                <span className="italic font-medium text-rose-dark">with Gifts</span>
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-cocoa sm:text-base">
                Discover thoughtful, personalized gifts and celebration hampers from{' '}
                <strong className="font-medium text-espresso">Gift &amp; more</strong> at Nemji Market, Ranoli. Order online with Cash on Delivery and direct WhatsApp confirmation.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                <Link to="/shop" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto">
                    Shop Collection
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link to="/customize" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
                    Customize a Gift
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Curated Gift Visual + Occasion Quick Panel */}
            <div className="grid gap-4 sm:grid-cols-12 lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-sand-border bg-sand sm:col-span-7">
                <img
                  src={heroImage}
                  alt="Curated gifts from Gift & more"
                  className="h-full w-full object-cover"
                />
                <Link
                  to="/shop"
                  className="absolute bottom-3 left-3 rounded-full border border-gold/60 bg-ivory/95 px-3.5 py-1.5 text-xs font-semibold text-espresso shadow-card hover:bg-ivory"
                >
                  New Arrivals • Shop Now
                </Link>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-sand-border bg-cream p-4 sm:col-span-5">
                <p className="border-b border-sand-border pb-2 text-center text-xs font-semibold uppercase tracking-widest text-rose-dark">
                  Perfect For
                </p>
                <ul className="mt-2 space-y-1">
                  {OCCASION_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          className="flex min-h-[38px] items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium text-espresso transition-colors hover:bg-sand/70 hover:text-rose-dark"
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0 text-rose-dark" aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Strip */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
                Collections
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
                Shop by Category
              </h2>
            </div>
            <Link to="/categories" className="text-sm font-medium text-rose-dark hover:underline">
              See all
            </Link>
          </div>

          <div className="mt-5 flex snap-x gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-6 lg:gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="group flex w-36 shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-sand-border bg-ivory p-2.5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover sm:w-auto"
              >
                <div className="aspect-square w-full overflow-hidden rounded-lg bg-sand">
                  {cat.image?.url ? (
                    <img
                      src={cat.image.url}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-rose-dark">
                      <Gift className="h-6 w-6" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <span className="mt-2.5 text-center text-xs font-semibold text-espresso sm:text-sm">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Trust Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 rounded-xl border border-sand-border bg-ivory px-6 py-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-rose-dark" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-espresso">Carefully Handpicked</p>
              <p className="text-xs text-cocoa">Nemji Market, Ranoli</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 shrink-0 text-rose-dark" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-espresso">Cash on Delivery</p>
              <p className="text-xs text-cocoa">Free above {formatINR(settings.freeDeliveryThreshold)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-espresso">Personalized Gifts</p>
              <p className="text-xs text-cocoa">Made to order for you</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 shrink-0 text-sage" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-espresso">WhatsApp Support</p>
              <p className="text-xs text-cocoa">Direct store assistance</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dusty Rose Brand Strip */}
      <div className="my-4 bg-rose-dark px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-white sm:text-xs sm:tracking-[0.18em]">
        Gift &amp; more • Make Every Gift Special • Cash on Delivery
      </div>

      {/* Featured Gifts Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
              Explore Our Products
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              Featured Gifts
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-medium text-rose-dark hover:underline">
            See More →
          </Link>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <EmptyState
              icon={Gift}
              title="Could not load products"
              description={error}
              action={<Button onClick={() => void loadHomeData()}>Retry</Button>}
            />
          ) : featuredProducts.length === 0 ? (
            <EmptyState
              icon={Gift}
              title="New gifts arriving soon"
              description="Our catalog is being updated. Reach out on WhatsApp or submit a custom gift request."
              action={
                <Link to="/customize">
                  <Button>Customize a Gift</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Shop by Budget */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="border-t border-sand-border pt-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
            Thoughtful Picks for Every Budget
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
            Shop by Budget
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BUDGET_CARDS.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group flex flex-col justify-between rounded-xl border border-sand-border bg-ivory p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-rose/60 hover:shadow-card-hover"
              >
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-espresso group-hover:text-rose-dark">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-cocoa">{card.subtitle}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-rose-dark">
                  Explore <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Personalized & Custom Favorites */}
      {customizablePicks.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
                Personalized For Them
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
                Custom &amp; Personalized Favorites
              </h2>
            </div>
            <Link to="/shop" className="text-sm font-medium text-rose-dark hover:underline">
              Browse All →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {customizablePicks.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Boutique Visual Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            to="/shop?category=gift-hampers"
            className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-sand-border bg-ivory shadow-card"
          >
            <img
              src="/images/hamper-showcase.jpg"
              alt="Curated luxury gift hampers from Gift & more"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-espresso/80 px-5 py-3.5 text-ivory">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold">
                Curated Boxes
              </p>
              <p className="font-serif text-xl font-semibold">Signature Gift Hampers</p>
            </div>
          </Link>

          <Link
            to="/customize"
            className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-sand-border bg-ivory shadow-card"
          >
            <img
              src="/images/custom-frames.jpg"
              alt="Personalized photo frames and ceramic mugs"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-espresso/80 px-5 py-3.5 text-ivory">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold">
                Made to Order
              </p>
              <p className="font-serif text-xl font-semibold">Personalized Frames &amp; Mugs</p>
            </div>
          </Link>
        </div>
      </section>

      {/* How Ordering & Customization Works */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-sand-border bg-ivory p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
              Simple &amp; Transparent
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              How Ordering Works at Gift &amp; more
            </h2>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sand text-rose-dark">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-espresso">1. Pick &amp; Personalize</h3>
              <p className="text-sm leading-relaxed text-cocoa">
                Select any gift from our catalog, enter custom names or occasion notes, or submit a bespoke request with a reference photo.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sand text-rose-dark">
                <PackageCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-espresso">2. Cash on Delivery Checkout</h3>
              <p className="text-sm leading-relaxed text-cocoa">
                Place your order in seconds with no account required and zero advance online payment. Pay only when your gift arrives.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sand text-sage">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-espresso">3. Confirm &amp; Track on WhatsApp</h3>
              <p className="text-sm leading-relaxed text-cocoa">
                Share your generated Order ID directly with our Ranoli boutique on WhatsApp and track status anytime on our website.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Occasion Guide & Shop Gallery Preview */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
              Thoughtful Gifting Guide
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              Gifts for Every Celebration
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark hover:underline"
          >
            Open Shop &amp; Gift Gallery
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-sand-border bg-ivory p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-dark">Birthdays</p>
            <h3 className="mt-1.5 font-serif text-xl font-semibold text-espresso">
              Personal Surprises
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-cocoa">
              Custom photo mugs, LED memory lamps, and curated surprise boxes tailored with names, dates, and heartfelt notes.
            </p>
          </div>
          <div className="rounded-2xl border border-sand-border bg-ivory p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-dark">Anniversaries</p>
            <h3 className="mt-1.5 font-serif text-xl font-semibold text-espresso">
              Keepsake Frames
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-cocoa">
              Timeless collage frames, couple keepsakes, and warm home accents designed to celebrate shared milestones.
            </p>
          </div>
          <div className="rounded-2xl border border-sand-border bg-ivory p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-dark">Weddings &amp; Festivals</p>
            <h3 className="mt-1.5 font-serif text-xl font-semibold text-espresso">
              Signature Hampers
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-cocoa">
              Ribbon-wrapped gift hampers, return gifts, and festive platters assembled fresh at our Ranoli store.
            </p>
          </div>
          <div className="rounded-2xl border border-sand-border bg-ivory p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-dark">Care &amp; Packing</p>
            <h3 className="mt-1.5 font-serif text-xl font-semibold text-espresso">
              Ready to Present
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-cocoa">
              Every order is quality-checked, cushioned safely, and wrapped neatly so it arrives celebration-ready.
            </p>
          </div>
        </div>
      </section>

      {/* Visit Our Boutique & Custom Studio CTA */}
      <section className="border-t border-sand-border bg-sand/50">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-rose-dark">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Visit Our Physical Store
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso">
              {settings.storeName} — {settings.address}
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-cocoa">
              Prefer discussing a custom wedding hamper, corporate bulk order, or same-day Ranoli pickup? Message us on WhatsApp or follow our latest creations on Instagram.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/customize">
                <Button size="lg">Start Custom Request</Button>
              </Link>
              <a
                href={buildWhatsAppInquiryUrl(
                  'Hello Gift & more! I would like to discuss a custom gift.',
                  settings.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="whatsapp" size="lg">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat on WhatsApp
                </Button>
              </a>
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="lg">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Instagram
                </Button>
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-sand-border bg-ivory p-6 shadow-card lg:col-span-5">
            <h3 className="font-serif text-xl font-semibold text-espresso">
              Delivery &amp; Store Highlights
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between border-b border-sand-border pb-2">
                <dt className="text-cocoa">Payment Method</dt>
                <dd className="font-semibold text-espresso">Cash on Delivery (COD)</dd>
              </div>
              <div className="flex justify-between border-b border-sand-border pb-2">
                <dt className="text-cocoa">Standard Delivery</dt>
                <dd className="font-semibold tabular-nums text-espresso">
                  {formatINR(settings.deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between border-b border-sand-border pb-2">
                <dt className="text-cocoa">Free Delivery Above</dt>
                <dd className="font-semibold tabular-nums text-sage">
                  {formatINR(settings.freeDeliveryThreshold)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa">WhatsApp Desk</dt>
                <dd className="font-semibold tabular-nums text-espresso">
                  {settings.whatsappNumber}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
