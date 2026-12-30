import { ApiResponse } from '@/types/api';
import { Category } from '@/types/category';
import { apiClient } from './api';

export async function fetchPublicCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<ApiResponse<Category[]>>('/categories');
  return data.data;
}

export async function fetchCategoryBySlug(slug: string): Promise<Category> {
  const { data } = await apiClient.get<ApiResponse<Category>>(`/categories/${slug}`);
  return data.data;
}
