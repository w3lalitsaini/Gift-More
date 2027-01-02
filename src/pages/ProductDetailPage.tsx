import { ArrowLeft, Check, Maximize2, MessageCircle, Minus, Plus, ShoppingBag, Sparkles, X } from 'lucide-react';
import * as React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { EmptyState } from '@/components/common/EmptyState';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { ProductCard } from '@/components/common/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/features/cart/CartContext';
import { fetchProductBySlug, fetchPublicProducts } from '@/services/product.api';
import { Product } from '@/types/product';
import { buildProductInquiryMessage, buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCart();
  const { settings } = useStoreSettings();

  const [product, setProduct] = React.useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = React.useState<Product[]>([]);
  const [selectedImageIdx, setSelectedImageIdx] = React.useState(0);
  const [zoomOpen, setZoomOpen] = React.useState(false);
  const [quantity, setQuantity] = React.useState(1);
  const [customValues, setCustomValues] = React.useState<Record<string, string>>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    setError(null);
    setSelectedImageIdx(0);
    setQuantity(1);
    setCustomValues({});

    fetchProductBySlug(slug)
      .then((found) => {
        setProduct(found);
        const catSlug =
          typeof found.category === 'object' && found.category !== null
            ? found.category.slug
            : undefined;
        if (catSlug) {
          fetchPublicProducts({ category: catSlug, limit: 5 })
            .then((res) =>
              setRelatedProducts(res.items.filter((item) => item._id !== found._id).slice(0, 4))
            )
            .catch(() => setRelatedProducts([]));
        }
      })
      .catch(() => setError('This gift could not be found or is currently unavailable.'))
      .finally(() => setIsLoading(false));
  }, [slug]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-sand" />
          <div className="space-y-4">
            <div className="h-6 w-1/3 animate-pulse rounded bg-sand" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-sand" />
            <div className="h-24 w-full animate-pulse rounded bg-sand" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Product not available"
          description={error || 'The requested product was not found.'}
          action={
            <Link to="/shop">
              <Button>Back to Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const categoryObj =
    typeof product.category === 'object' && product.category !== null
      ? product.category
      : null;

  const isPriceOnRequest = product.pricingType === 'price_on_request';
  const isOutOfStock = !isPriceOnRequest && product.stock <= 0;
  const activeImage = product.images[selectedImageIdx];

  const handleAddToCart = () => {
    setFormError(null);
    if (product.isCustomizable && product.customizationFields.length > 0) {
      for (const field of product.customizationFields) {
        const val = customValues[field.label]?.trim() ?? '';
        if (field.required && !val) {
          setFormError(`Please enter "${field.label}" before adding to your bag.`);
          return;
        }
      }
    }

    const cleanedValues = Object.fromEntries(
      Object.entries(customValues).filter(([, v]) => v.trim().length > 0)
    );

    addItem(
      product,
      quantity,
      Object.keys(cleanedValues).length > 0 ? cleanedValues : undefined
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const whatsappInquiryHref = buildWhatsAppInquiryUrl(
    buildProductInquiryMessage(product.name, window.location.href),
    settings.whatsappNumber
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:pb-14">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-cocoa hover:text-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Shop
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-sand-border bg-ivory">
            {activeImage ? (
              <>
                <img
                  src={activeImage.url}
                  alt={activeImage.alt || product.name}
                  onClick={() => setZoomOpen(true)}
                  className="h-full w-full cursor-zoom-in object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-sand-border bg-ivory/90 text-espresso shadow-card hover:bg-ivory"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-cocoa">
                No image available
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.publicId}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                    idx === selectedImageIdx ? 'border-rose-dark' : 'border-sand-border'
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Customization */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {categoryObj && (
              <Link
                to={`/shop?category=${categoryObj.slug}`}
                className="text-xs font-semibold uppercase tracking-widest text-rose-dark hover:underline"
              >
                {categoryObj.name}
              </Link>
            )}
            {product.isCustomizable && (
              <Badge variant="gold" className="gap-1">
                <Sparkles className="h-3 w-3 text-gold" aria-hidden="true" />
                Customizable
              </Badge>
            )}
          </div>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
            {product.name}
          </h1>

          {product.shortDescription && (
            <p className="mt-2 text-base font-medium text-cocoa">{product.shortDescription}</p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <PriceDisplay
              pricingType={product.pricingType}
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              size="lg"
            />
            {!isPriceOnRequest && (
              <Badge variant={isOutOfStock ? 'error' : product.stock <= 5 ? 'warning' : 'success'}>
                {isOutOfStock
                  ? 'Out of Stock'
                  : product.stock <= 5
                    ? `Only ${product.stock} left`
                    : 'In Stock'}
              </Badge>
            )}
          </div>

          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-cocoa sm:text-base">
            {product.description}
          </p>

          {/* Dynamic Customization Fields */}
          {product.isCustomizable && product.customizationFields.length > 0 && (
            <div className="mt-6 space-y-4 rounded-xl border border-sand-border bg-ivory p-5">
              <h2 className="font-serif text-xl font-semibold text-espresso">
                Personalize Your Gift
              </h2>

              {product.customizationFields.map((field) => {
                const fieldId = `custom-${field.label.replace(/\s+/g, '-').toLowerCase()}`;
                const value = customValues[field.label] || '';

                return (
                  <div key={field.label}>
                    <label
                      htmlFor={fieldId}
                      className="mb-1.5 block text-sm font-medium text-espresso"
                    >
                      {field.label}
                      {field.required && <span className="ml-1 text-terracotta">*</span>}
                    </label>

                    {field.type === 'textarea' ? (
                      <textarea
                        id={fieldId}
                        rows={3}
                        maxLength={field.maxLength}
                        value={value}
                        onChange={(e) =>
                          setCustomValues((prev) => ({ ...prev, [field.label]: e.target.value }))
                        }
                        className="w-full rounded-lg border border-sand-border bg-cream px-3.5 py-2.5 text-sm text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
                      />
                    ) : field.type === 'select' && field.options ? (
                      <select
                        id={fieldId}
                        value={value}
                        onChange={(e) =>
                          setCustomValues((prev) => ({ ...prev, [field.label]: e.target.value }))
                        }
                        className="h-11 w-full rounded-lg border border-sand-border bg-cream px-3.5 text-sm text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
                      >
                        <option value="">Select an option</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        id={fieldId}
                        maxLength={field.maxLength}
                        value={value}
                        onChange={(e) =>
                          setCustomValues((prev) => ({ ...prev, [field.label]: e.target.value }))
                        }
                        className="bg-cream"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {formError && (
            <p role="alert" className="mt-4 text-sm font-medium text-terracotta">
              {formError}
            </p>
          )}

          {/* Purchase / Inquiry Actions */}
          <div className="mt-6 space-y-3">
            {isPriceOnRequest ? (
              <div className="flex flex-wrap gap-3">
                <a href={whatsappInquiryHref} target="_blank" rel="noopener noreferrer">
                  <Button variant="whatsapp" size="lg">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Request Quote on WhatsApp
                  </Button>
                </a>
                <Link to={`/customize?product=${product._id}&name=${encodeURIComponent(product.name)}`}>
                  <Button variant="outline" size="lg">
                    Customize This Gift
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-full border border-sand-border bg-ivory">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={isOutOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-11 items-center justify-center text-espresso disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={isOutOfStock || quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="flex h-11 w-11 items-center justify-center text-espresso disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  size="lg"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className="flex-1 sm:flex-initial"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Added to Bag
                    </>
                  ) : isOutOfStock ? (
                    'Out of Stock'
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      Add to Gift Bag
                    </>
                  )}
                </Button>
              </div>
            )}

            <p className="text-xs text-cocoa">
              Cash on Delivery (COD) • Handled directly by Gift &amp; more, Ranoli
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 border-t border-sand-border pt-12">
          <h2 className="font-serif text-2xl font-semibold text-espresso sm:text-3xl">
            You May Also Like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Image Zoom */}
      {zoomOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            aria-label="Close zoom"
            onClick={() => setZoomOpen(false)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-ivory text-espresso"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={activeImage.url}
            alt={activeImage.alt || product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}

      {/* Sticky Mobile Bar */}
      {!isPriceOnRequest && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-sand-border bg-ivory/95 px-4 py-3 lg:hidden">
          <PriceDisplay pricingType={product.pricingType} price={product.price} size="md" />
          <Button disabled={isOutOfStock} onClick={handleAddToCart} className="px-6">
            {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
          </Button>
        </div>
      )}
    </section>
  );
}
