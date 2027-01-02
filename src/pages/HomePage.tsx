import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cake,
  Gem,
  Gift,
  Heart,
  Home,
  MessageCircle,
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

export default function HomePage() {
  const { settings } = useStoreSettings();
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadHomeData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [cats, prods] = await Promise.all([
        fetchPublicCategories(),
        fetchPublicProducts({ featured: true, limit: 8 }),
      ]);
      setCategories(cats);
      if (prods.items.length > 0) {
        setFeaturedProducts(prods.items);
      } else {
        const latest = await fetchPublicProducts({ limit: 8 });
        setFeaturedProducts(latest.items);
      }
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

  return (
    <div>
      {/* Boutique Editorial Hero Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-sand-border bg-ivory shadow-card">
          <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-12">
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
                <strong className="font-medium text-espresso">Gift &amp; more</strong> at Nemji Market, Ranoli. Pay with Cash on Delivery.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/shop">
                  <Button size="lg">
                    Shop Collection
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link to="/customize">
                  <Button variant="outline" size="lg">
                    <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
                    Customize a Gift
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Curated Gift Visual + Occasion Quick Panel */}
            <div className="grid gap-4 sm:grid-cols-12 lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-sand-border bg-sand sm:col-span-7">
                {heroImage ? (
                  <img
                    src={heroImage}
                    alt="Curated gifts from Gift & more"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-rose-dark">
                    <Gift className="h-10 w-10" aria-hidden="true" />
                    <span className="mt-2 font-serif text-xl font-semibold text-espresso">
                      Curated with Care
                    </span>
                  </div>
                )}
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

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-sand-border bg-ivory p-2.5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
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
      <div className="my-4 bg-rose-dark px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.18em] text-white">
        Gift &amp; more • Make Every Gift Special • Cash on Delivery Available
      </div>

      {/* Featured Gifts Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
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

      {/* Boutique Visual Showcase */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            to="/shop"
            className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-sand-border bg-ivory shadow-card"
          >
            <img
              src="/images/hamper-showcase.jpg"
              alt="Curated luxury gift hampers from Gift & more"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-espresso/75 px-5 py-3.5 text-ivory">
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
            <div className="absolute inset-x-0 bottom-0 bg-espresso/75 px-5 py-3.5 text-ivory">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold">
                Made to Order
              </p>
              <p className="font-serif text-xl font-semibold">Personalized Frames &amp; Mugs</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Custom Studio CTA */}
      <section className="border-t border-sand-border bg-sand/50">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
              Bespoke Gifting
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              Looking for something custom-made?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-cocoa">
              Share your occasion, budget, and reference photo. Our Ranoli boutique will craft a personalized gift or hamper tailored to you.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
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
          </div>
        </div>
      </section>
    </div>
  );
}
