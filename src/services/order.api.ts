import { ApiResponse } from '@/types/api';
import { CreateOrderPayload, CreateOrderResult, Order } from '@/types/order';
import { apiClient } from './api';

export async function createCodOrder(
  payload: CreateOrderPayload
): Promise<CreateOrderResult> {
  const { data } = await apiClient.post<ApiResponse<CreateOrderResult>>('/orders', payload);
  return data.data;
}

export async function trackCustomerOrder(
  orderNumber: string,
  phone: string
): Promise<Order> {
  const { data } = await apiClient.post<ApiResponse<Order>>('/orders/track', {
    orderNumber,
    phone,
  });
  return data.data;
}
