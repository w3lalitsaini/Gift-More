import { StoreSettings } from '@/types/settings';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateDeliveryCharge(
  subtotal: number,
  settings: Pick<StoreSettings, 'deliveryCharge' | 'freeDeliveryThreshold'>
): number {
  if (subtotal <= 0) return 0;
  return subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryCharge;
}
