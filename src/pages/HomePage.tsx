import { motion } from 'framer-motion';
import { ArrowRight, Gift, MapPin, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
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

  return (
    <div>
      {/* Editorial Split Hero */}
      <section className="border-b border-sand-border bg-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="lg:col-span-7"
          >
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-rose-dark">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Nemji Market, Ranoli • Sikar
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] text-espresso sm:text-5xl lg:text-6xl">
              Make Every Gift Special.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-cocoa sm:text-lg">
              Thoughtfully curated gifts, personalized keepsakes, and custom celebration hampers from{' '}
              <strong className="font-medium text-espresso">Gift &amp; more</strong>. Order online with Cash on Delivery and direct WhatsApp confirmation.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop">
                <Button size="lg">
                  Shop Gifts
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

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-sand-border bg-ivory p-6 sm:p-8 shadow-card">
              <div className="flex items-center gap-3 border-b border-sand-border pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-rose-dark">
                  <Gift className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-espresso">
                    Bespoke Gift Studio
                  </h2>
                  <p className="text-xs text-cocoa">Crafted to order for every milestone</p>
                </div>
              </div>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-rose-dark" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-espresso">Cash on Delivery Only</dt>
                    <dd className="text-cocoa">
                      Pay comfortably when your gift arrives. Free delivery on orders above{' '}
                      <span className="tabular-nums font-medium text-espresso">
                        {formatINR(settings.freeDeliveryThreshold)}
                      </span>
                      .
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-espresso">Personalization Included</dt>
                    <dd className="text-cocoa">
                      Add names, dates, messages, or upload your own reference design.
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-espresso">WhatsApp Order Support</dt>
                    <dd className="text-cocoa">
                      Instant order confirmation and design previews directly with our Ranoli store.
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Curated Categories Strip */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
                Collections
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
                Browse by Category
              </h2>
            </div>
            <Link
              to="/categories"
              className="text-sm font-medium text-rose-dark hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-sand-border bg-ivory p-3 transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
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
                <span className="mt-2.5 text-center text-sm font-semibold text-espresso">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Gifts Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
              Curated Selection
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              Featured Gifts
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-medium text-rose-dark hover:underline">
            Shop all gifts
          </Link>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <ProductGridSkeleton count={4} />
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

      {/* Personalized Atelier Highlight */}
      <section className="border-y border-sand-border bg-sand/50">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:py-16 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
              Custom Creations
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
              Have a specific gift idea in mind?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-cocoa sm:text-base">
              Share your occasion, budget, and reference photo. Our team at Nemji Market, Ranoli will craft a personalized gift or custom hamper just for you.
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

      {/* Store Trust Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-rose-dark" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-espresso">Trusted Local Boutique</h3>
              <p className="mt-1 text-sm text-cocoa">
                Visit us in person at Nemji Market, Ranoli, Sikar, Rajasthan.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-rose-dark" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-espresso">100% Cash on Delivery</h3>
              <p className="mt-1 text-sm text-cocoa">
                No advance card payment required. Pay securely at delivery.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-espresso">Made with Care</h3>
              <p className="mt-1 text-sm text-cocoa">
                Every personalized item is checked for quality before dispatch.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
