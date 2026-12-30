import { ApiResponse } from '@/types/api';
import { StoreSettings } from '@/types/settings';
import { apiClient } from './api';

export async function fetchPublicSettings(): Promise<StoreSettings> {
  const { data } = await apiClient.get<ApiResponse<StoreSettings>>('/settings/public');
  return data.data;
}
