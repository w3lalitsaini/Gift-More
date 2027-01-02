import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '@/types/product';
import { Badge } from '../ui/badge';
import { PriceDisplay } from './PriceDisplay';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images[0];
  const categoryName =
    typeof product.category === 'object' && product.category !== null
      ? product.category.name
      : 'Gift';
  const isOutOfStock = product.pricingType === 'fixed' && product.stock <= 0;

  const discountPercent =
    product.pricingType === 'fixed' &&
    typeof product.price === 'number' &&
    typeof product.compareAtPrice === 'number' &&
    product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-sand-border bg-ivory p-3 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-4"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-sand">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt || product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-cocoa">
            Gift &amp; more
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {discountPercent > 0 && !isOutOfStock && (
            <Badge variant="rose" className="bg-rose-dark text-white">
              {discountPercent}% OFF
            </Badge>
          )}
          {product.isCustomizable && (
            <Badge variant="gold" className="gap-1 bg-ivory/95">
              <Sparkles className="h-3 w-3 text-gold" aria-hidden="true" />
              Customizable
            </Badge>
          )}
          {isOutOfStock && <Badge variant="error">Out of Stock</Badge>}
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-cocoa">
            {categoryName}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-espresso sm:text-base">
            {product.name}
          </h3>
        </div>

        <PriceDisplay
          pricingType={product.pricingType}
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          size="sm"
        />
      </div>
    </Link>
  );
}
