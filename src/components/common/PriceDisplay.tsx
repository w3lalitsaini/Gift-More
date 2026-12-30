import { PricingType } from '@/types/product';
import { cn } from '@/utils/cn';
import { formatINR } from '@/utils/formatCurrency';
import { Badge } from '../ui/badge';

interface PriceDisplayProps {
  pricingType: PricingType;
  price?: number;
  compareAtPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PriceDisplay({
  pricingType,
  price,
  compareAtPrice,
  size = 'md',
  className,
}: PriceDisplayProps) {
  if (pricingType === 'price_on_request' || typeof price !== 'number') {
    return (
      <Badge variant="gold" className={className}>
        Price on Request
      </Badge>
    );
  }

  const sizeClass =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <div className={cn('flex items-baseline gap-2 tabular-nums', className)}>
      <span className={cn('font-semibold text-espresso', sizeClass)}>
        {formatINR(price)}
      </span>
      {typeof compareAtPrice === 'number' && compareAtPrice > price && (
        <span className="text-xs text-cocoa line-through">
          {formatINR(compareAtPrice)}
        </span>
      )}
    </div>
  );
}
