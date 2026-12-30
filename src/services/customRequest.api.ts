import { ApiResponse } from '@/types/api';
import {
  CreateCustomRequestPayload,
  CustomRequest,
  ReferenceImage,
} from '@/types/customRequest';
import { apiClient } from './api';

export async function uploadCustomReferenceImage(file: File): Promise<ReferenceImage> {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await apiClient.post<ApiResponse<ReferenceImage>>(
    '/upload/custom-reference',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return data.data;
}

export async function submitCustomRequest(
  payload: CreateCustomRequestPayload
): Promise<CustomRequest> {
  const { data } = await apiClient.post<ApiResponse<CustomRequest>>(
    '/custom-requests',
    payload
  );
  return data.data;
}
