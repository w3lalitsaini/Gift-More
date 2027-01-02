import { act, render, renderHook, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ProductCard } from '@/components/common/ProductCard';
import { CartProvider, useCart } from '@/features/cart/CartContext';
import { Product } from '@/types/product';
import { calculateDeliveryCharge, formatINR } from '@/utils/formatCurrency';

const sampleFixedProduct: Product = {
  _id: '65f000000000000000000001',
  name: 'Custom Name Ceramic Mug',
  slug: 'custom-name-ceramic-mug',
  description: 'Glossy 330ml ceramic mug.',
  category: { _id: 'cat1', name: 'Personalized Mugs', slug: 'personalized-mugs' },
  images: [{ url: 'https://example.com/mug.jpg', publicId: 'seed/mug' }],
  pricingType: 'fixed',
  price: 299,
  stock: 5,
  isCustomizable: true,
  customizationFields: [],
  tags: ['mug'],
  isFeatured: true,
  isActive: true,
  createdAt: '2027-01-01T00:00:00.000Z',
  updatedAt: '2027-01-01T00:00:00.000Z',
};

const samplePorProduct: Product = {
  ...sampleFixedProduct,
  _id: '65f000000000000000000002',
  name: 'Bespoke Wedding Hamper',
  slug: 'bespoke-wedding-hamper',
  pricingType: 'price_on_request',
  price: undefined,
};

describe('Gift & more Frontend Utilities, Cart & Components', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('formats INR and computes delivery charge accurately', () => {
    expect(formatINR(1299)).toContain('1,299');
    expect(calculateDeliveryCharge(0, { deliveryCharge: 50, freeDeliveryThreshold: 999 })).toBe(0);
    expect(calculateDeliveryCharge(500, { deliveryCharge: 50, freeDeliveryThreshold: 999 })).toBe(50);
    expect(calculateDeliveryCharge(999, { deliveryCharge: 50, freeDeliveryThreshold: 999 })).toBe(0);
  });

  it('manages cart items and blocks price_on_request items', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => <CartProvider>{children}</CartProvider>,
    });

    act(() => {
      result.current.addItem(sampleFixedProduct, 2, { 'Name on Mug': 'Priya' });
      result.current.addItem(samplePorProduct, 1);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.totalItems).toBe(2);
    expect(result.current.subtotal).toBe(598);

    act(() => {
      result.current.updateQuantity(result.current.items[0]!.key, 10);
    });
    // Capped at maxStock (5)
    expect(result.current.items[0]!.quantity).toBe(5);
  });

  it('renders ProductCard for fixed-price and Price on Request items', () => {
    render(
      <MemoryRouter>
        <ProductCard product={sampleFixedProduct} />
        <ProductCard product={samplePorProduct} />
      </MemoryRouter>
    );

    expect(screen.getByText('Custom Name Ceramic Mug')).toBeInTheDocument();
    expect(screen.getByText('Bespoke Wedding Hamper')).toBeInTheDocument();
    expect(screen.getByText('Price on Request')).toBeInTheDocument();
  });

  it('catches render errors inside ErrorBoundary', () => {
    const Broken = () => {
      throw new Error('Test crash');
    };
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });
});
