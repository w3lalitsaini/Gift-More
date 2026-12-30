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
