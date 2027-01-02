import {
  ArrowRight,
  Gift,
  MapPin,
  MessageCircle,
  PackageCheck,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { EmptyState } from '@/components/common/EmptyState';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { ProductGridSkeleton } from '@/components/common/Skeletons';
import { InstagramIcon } from '@/components/common/SocialIcons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { fetchPublicCategories } from '@/services/category.api';
import { fetchPublicProducts } from '@/services/product.api';
import { Category } from '@/types/category';
import { Product } from '@/types/product';
import { cn } from '@/utils/cn';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

const SHOP_SHOWCASE = [
  {
    src: '/images/hero-gift-box.jpg',
    title: 'Boutique Gift Wrapping Studio',
    caption:
      'Every gift box is hand-packed at our Nemji Market, Ranoli boutique with warm ribbons, protective cushioning, and personalized message cards.',
  },
  {
    src: '/images/hamper-showcase.jpg',
    title: 'Curated Celebration Hampers',
    caption:
      'Thoughtfully paired hampers for birthdays, anniversaries, weddings, festivals, and corporate milestones — ready for Cash on Delivery.',
  },
  {
    src: '/images/custom-frames.jpg',
    title: 'Personalized Keepsakes & Frames',
    caption:
      'Custom photo frames, engraved mugs, memory LED lamps, and bespoke keepsakes crafted from your favorite moments.',
  },
];

export default function GalleryPage() {
  const { settings } = useStoreSettings();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');
  const [lightboxProduct, setLightboxProduct] = React.useState<Product | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadGallery = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [cats, firstPage] = await Promise.all([
        fetchPublicCategories(),
        fetchPublicProducts({ page: 1, limit: 48, sort: 'newest' }),
      ]);
      let allItems = [...firstPage.items];
      const totalPages = firstPage.pagination.totalPages;
      if (totalPages > 1) {
        const rest = await Promise.all(
          Array.from({ length: Math.min(totalPages - 1, 4) }, (_, idx) =>
            fetchPublicProducts({ page: idx + 2, limit: 48, sort: 'newest' })
          )
        );
        for (const pageRes of rest) {
          allItems = allItems.concat(pageRes.items);
        }
      }
      setCategories(cats);
      setProducts(allItems);
    } catch {
      setError('Unable to load gallery items right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadGallery();
  }, [loadGallery]);

  React.useEffect(() => {
    if (!lightboxProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxProduct]);

  const filteredProducts = React.useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter(
      (p) =>
        typeof p.category === 'object' &&
        p.category !== null &&
        (p.category.slug === selectedCategory || p.category._id === selectedCategory)
    );
  }, [products, selectedCategory]);

  const whatsappHref = buildWhatsAppInquiryUrl(
    'Hello Gift & more! I saw your shop gallery and would like to ask about an item.',
    settings.whatsappNumber
  );

  return (
    <div>
      {/* Editorial Shop & Gallery Header */}
      <section className="border-b border-sand-border bg-ivory">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-rose-dark">
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                Inside Gift &amp; more Boutique
              </p>
              <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
                Explore Our Shop &amp; Complete Gift Gallery
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cocoa sm:text-base">
                Take a closer look at every gift in our collection alongside scenes from our physical boutique at{' '}
                <strong className="font-semibold text-espresso">{settings.address}</strong>. Browse all items below, preview details, or visit us in Ranoli for personalized hampers and same-day assistance.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/shop">
                  <Button size="lg">
                    Shop Full Catalog
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  <Button variant="whatsapp" size="lg">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp Us
                  </Button>
                </a>
                <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="lg">
                    <InstagramIcon className="h-4 w-4" />
                    Follow on Instagram
                  </Button>
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-sand-border bg-cream p-5 shadow-card lg:col-span-5">
              <h2 className="font-serif text-2xl font-semibold text-espresso">
                Visit Our Physical Shop
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-cocoa">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-dark" aria-hidden="true" />
                  <span>{settings.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>In-store gift wrapping, custom name printing, and bespoke hamper assembly.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Cash on Delivery (COD) available on all online and WhatsApp orders.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Shop Showcase Photography */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
              Our Craft &amp; Storefront
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              Inside the Boutique
            </h2>
          </div>
          <Link
            to="/customize"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-dark hover:underline"
          >
            Request a Custom Hamper
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SHOP_SHOWCASE.map((item) => (
            <article
              key={item.title}
              className="overflow-hidden rounded-2xl border border-sand-border bg-ivory shadow-card"
            >
              <div className="aspect-[4/3] overflow-hidden bg-sand">
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="font-serif text-xl font-semibold text-espresso">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-cocoa">{item.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Complete Product Visual Gallery */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-sand-border pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
              Visual Catalog
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              All Gift Items ({filteredProducts.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                selectedCategory === 'all'
                  ? 'border-rose-dark bg-rose-dark text-white'
                  : 'border-sand-border bg-ivory text-espresso hover:bg-sand'
              )}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  selectedCategory === cat.slug
                    ? 'border-rose-dark bg-rose-dark text-white'
                    : 'border-sand-border bg-ivory text-espresso hover:bg-sand'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="mt-8">
            <ProductGridSkeleton count={8} />
          </div>
        ) : error ? (
          <div className="mt-8">
            <EmptyState
              icon={Gift}
              title="Gallery unavailable"
              description={error}
              action={
                <Button onClick={() => void loadGallery()}>Retry</Button>
              }
            />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={Gift}
              title="No items in this category yet"
              description="Try selecting another category or view our full shop catalog."
              action={
                <Button onClick={() => setSelectedCategory('all')}>
                  Show All Items
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const imageUrl = product.images[0]?.url || '/images/hero-gift-box.jpg';
              return (
                <article
                  key={product._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-sand-border bg-ivory shadow-card transition-shadow hover:shadow-drawer"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxProduct(product)}
                    aria-label={`Preview ${product.name}`}
                    className="relative aspect-square overflow-hidden bg-sand text-left"
                  >
                    <img
                      src={imageUrl}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                      {product.isCustomizable && (
                        <Badge variant="rose">Customizable</Badge>
                      )}
                      {product.stock <= 0 && (
                        <Badge variant="warning">Out of Stock</Badge>
                      )}
                    </div>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                    <div>
                      {typeof product.category === 'object' && product.category !== null && (
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-cocoa">
                          {product.category.name}
                        </p>
                      )}
                      <Link
                        to={`/product/${product.slug}`}
                        className="mt-1 line-clamp-2 text-sm font-semibold text-espresso hover:text-rose-dark"
                      >
                        {product.name}
                      </Link>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-sand-border/70 pt-2.5">
                      <PriceDisplay
                        pricingType={product.pricingType}
                        price={product.price}
                        className="text-sm font-semibold text-espresso"
                      />
                      <Link
                        to={`/product/${product.slug}`}
                        className="text-xs font-semibold text-rose-dark hover:underline"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Preview Lightbox */}
      {lightboxProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxProduct.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/75 p-4"
          onClick={() => setLightboxProduct(null)}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-sand-border bg-ivory shadow-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxProduct(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 z-10 rounded-full bg-ivory/90 p-2 text-espresso shadow-card hover:bg-sand"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="grid sm:grid-cols-2">
              <div className="aspect-square bg-sand">
                <img
                  src={lightboxProduct.images[0]?.url || '/images/hero-gift-box.jpg'}
                  alt={lightboxProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-between p-5 sm:p-6">
                <div>
                  {typeof lightboxProduct.category === 'object' && lightboxProduct.category !== null && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-rose-dark">
                      {lightboxProduct.category.name}
                    </p>
                  )}
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-espresso">
                    {lightboxProduct.name}
                  </h3>
                  <div className="mt-2">
                    <PriceDisplay
                      pricingType={lightboxProduct.pricingType}
                      price={lightboxProduct.price}
                      className="text-lg font-semibold text-espresso"
                    />
                  </div>
                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-cocoa">
                    {lightboxProduct.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link
                    to={`/product/${lightboxProduct.slug}`}
                    className="flex-1"
                    onClick={() => setLightboxProduct(null)}
                  >
                    <Button className="w-full">View Full Details</Button>
                  </Link>
                  <a
                    href={buildWhatsAppInquiryUrl(
                      `Hello Gift & more! I saw "${lightboxProduct.name}" in your gallery and would like to know more.`,
                      settings.whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="whatsapp" size="icon" aria-label="Ask on WhatsApp">
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
