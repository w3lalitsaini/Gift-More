import { ApiResponse, PaginatedResponse } from '@/types/api';
import { Product, PricingType } from '@/types/product';
import { apiClient } from './api';

export interface ListProductsParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  pricingType?: PricingType;
  featured?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
}

export async function fetchPublicProducts(
  params: ListProductsParams = {}
): Promise<PaginatedResponse<Product>> {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Product>>>('/products', {
    params: {
      ...params,
      featured: params.featured ? 'true' : undefined,
    },
  });
  return data.data;
}

export async function fetchProductBySlug(slug: string): Promise<Product> {
  const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${slug}`);
  return data.data;
}

export interface ValidatedCartItemResult {
  productId: string;
  available: boolean;
  reason?: string;
  name?: string;
  slug?: string;
  unitPrice?: number;
  maxStock?: number;
  image?: string;
  adjustedQuantity?: number;
}

export async function validateCartItems(
  items: Array<{ productId: string; quantity: number }>
): Promise<ValidatedCartItemResult[]> {
  const { data } = await apiClient.post<ApiResponse<ValidatedCartItemResult[]>>(
    '/products/validate-cart',
    { items }
  );
  return data.data;
}
