import { ApiResponse, PaginatedResponse } from '@/types/api';
import { Category } from '@/types/category';
import { CustomRequest, CustomRequestStatus } from '@/types/customRequest';
import { Order, OrderStatus } from '@/types/order';
import { Product } from '@/types/product';
import { AdminUser, StoreSettings } from '@/types/settings';
import { apiClient } from './api';

export interface AdminAnalytics {
  kpis: {
    totalProducts: number;
    activeProducts: number;
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
    pendingCustomRequests: number;
    deliveredRevenue: number;
    pipelineRevenue: number;
  };
  lowStockProducts: Array<Pick<Product, '_id' | 'name' | 'slug' | 'stock' | 'pricingType' | 'price'>>;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    customer: { name: string; phone: string };
    totalAmount: number;
    status: OrderStatus;
    createdAt: string;
  }>;
}

export interface AggregatedCustomer {
  _id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  city: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export async function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<string> {
  const { data } = await apiClient.post<ApiResponse<{ user: AdminUser }>>('/auth/register', payload);
  return data.message || 'Account created.';
}

export async function adminLogin(email: string, password: string): Promise<AdminUser> {
  const { data } = await apiClient.post<ApiResponse<{ admin: AdminUser }>>('/auth/login', {
    email,
    password,
  });
  return data.data.admin;
}

export async function adminLogout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function fetchAdminMe(): Promise<AdminUser> {
  const { data } = await apiClient.get<ApiResponse<{ admin: AdminUser }>>('/auth/me');
  return data.data.admin;
}

export async function requestAdminPasswordReset(email: string): Promise<string> {
  const { data } = await apiClient.post<ApiResponse<null>>('/auth/forgot-password', { email });
  return data.message || 'Reset code sent if account exists.';
}

export async function resetAdminPassword(payload: {
  email: string;
  otp: string;
  newPassword: string;
}): Promise<string> {
  const { data } = await apiClient.post<ApiResponse<null>>('/auth/reset-password', payload);
  return data.message || 'Password updated successfully.';
}

export async function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  const { data } = await apiClient.get<ApiResponse<AdminAnalytics>>('/admin/analytics');
  return data.data;
}

export async function fetchAdminCustomers(): Promise<AggregatedCustomer[]> {
  const { data } = await apiClient.get<ApiResponse<AggregatedCustomer[]>>('/admin/customers');
  return data.data;
}

export async function uploadAdminImage(file: File): Promise<{ url: string; publicId: string }> {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await apiClient.post<ApiResponse<{ url: string; publicId: string }>>(
    '/upload/image',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return data.data;
}

export async function deleteAdminImage(publicId: string): Promise<void> {
  await apiClient.delete('/upload/image', { data: { publicId } });
}

export async function fetchAdminCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<ApiResponse<Category[]>>('/admin/categories');
  return data.data;
}

export async function createAdminCategory(payload: Partial<Category>): Promise<Category> {
  const { data } = await apiClient.post<ApiResponse<Category>>('/admin/categories', payload);
  return data.data;
}

export async function updateAdminCategory(id: string, payload: Partial<Category>): Promise<Category> {
  const { data } = await apiClient.put<ApiResponse<Category>>(`/admin/categories/${id}`, payload);
  return data.data;
}

export async function deleteAdminCategory(id: string): Promise<void> {
  await apiClient.delete(`/admin/categories/${id}`);
}

export async function fetchAdminProducts(params: Record<string, unknown> = {}): Promise<PaginatedResponse<Product>> {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Product>>>('/admin/products', { params });
  return data.data;
}

export async function createAdminProduct(payload: Record<string, unknown>): Promise<Product> {
  const { data } = await apiClient.post<ApiResponse<Product>>('/admin/products', payload);
  return data.data;
}

export async function updateAdminProduct(id: string, payload: Record<string, unknown>): Promise<Product> {
  const { data } = await apiClient.put<ApiResponse<Product>>(`/admin/products/${id}`, payload);
  return data.data;
}

export async function updateAdminProductStock(id: string, stock: number): Promise<Product> {
  const { data } = await apiClient.patch<ApiResponse<Product>>(`/admin/products/${id}/stock`, { stock });
  return data.data;
}

export async function archiveAdminProduct(id: string): Promise<Product> {
  const { data } = await apiClient.patch<ApiResponse<Product>>(`/admin/products/${id}/archive`);
  return data.data;
}

export async function restoreAdminProduct(id: string): Promise<Product> {
  const { data } = await apiClient.patch<ApiResponse<Product>>(`/admin/products/${id}/restore`);
  return data.data;
}

export async function deleteAdminProduct(id: string): Promise<void> {
  await apiClient.delete(`/admin/products/${id}`);
}

export async function fetchAdminOrders(params: Record<string, unknown> = {}): Promise<PaginatedResponse<Order>> {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Order>>>('/admin/orders', { params });
  return data.data;
}

export async function fetchAdminOrderById(id: string): Promise<Order> {
  const { data } = await apiClient.get<ApiResponse<Order>>(`/admin/orders/${id}`);
  return data.data;
}

export async function updateAdminOrderStatus(
  id: string,
  payload: { status: OrderStatus; note?: string; adminNote?: string }
): Promise<Order> {
  const { data } = await apiClient.patch<ApiResponse<Order>>(`/admin/orders/${id}/status`, payload);
  return data.data;
}

export async function fetchAdminCustomRequests(
  params: Record<string, unknown> = {}
): Promise<PaginatedResponse<CustomRequest>> {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<CustomRequest>>>(
    '/admin/custom-requests',
    { params }
  );
  return data.data;
}

export async function updateAdminCustomRequest(
  id: string,
  payload: { status?: CustomRequestStatus; quotedPrice?: number; adminNotes?: string }
): Promise<CustomRequest> {
  const { data } = await apiClient.patch<ApiResponse<CustomRequest>>(
    `/admin/custom-requests/${id}`,
    payload
  );
  return data.data;
}

export async function updateAdminSettings(payload: Partial<StoreSettings>): Promise<StoreSettings> {
  const { data } = await apiClient.put<ApiResponse<StoreSettings>>('/admin/settings', payload);
  return data.data;
}
