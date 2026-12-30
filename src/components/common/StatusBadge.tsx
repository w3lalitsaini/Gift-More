import { OrderStatus } from '@/types/order';
import { CustomRequestStatus } from '@/types/customRequest';
import { Badge } from '../ui/badge';

const ORDER_LABELS: Record<OrderStatus, { label: string; variant: 'warning' | 'rose' | 'success' | 'error' | 'default' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'rose' },
  preparing: { label: 'Preparing', variant: 'rose' },
  out_for_delivery: { label: 'Out for Delivery', variant: 'default' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'error' },
};

const REQUEST_LABELS: Record<CustomRequestStatus, { label: string; variant: 'warning' | 'rose' | 'success' | 'error' | 'default' }> = {
  new: { label: 'New', variant: 'warning' },
  contacted: { label: 'Contacted', variant: 'default' },
  quoted: { label: 'Quoted', variant: 'rose' },
  in_progress: { label: 'In Progress', variant: 'rose' },
  completed: { label: 'Completed', variant: 'success' },
  closed: { label: 'Closed', variant: 'default' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = ORDER_LABELS[status] ?? { label: status, variant: 'default' };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function CustomRequestStatusBadge({ status }: { status: CustomRequestStatus }) {
  const config = REQUEST_LABELS[status] ?? { label: status, variant: 'default' };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
