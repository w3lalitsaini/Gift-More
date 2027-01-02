export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderCustomer {
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
}

export interface ShippingAddress {
  line1: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItem {
  product: string;
  nameSnapshot: string;
  imageSnapshot?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  customizationValues?: Record<string, string>;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  updatedAt: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: OrderCustomer;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'COD';
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  customerNote?: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  customer: OrderCustomer;
  shippingAddress: ShippingAddress;
  items: Array<{
    productId: string;
    quantity: number;
    customizationValues?: Record<string, string>;
  }>;
  customerNote?: string;
  idempotencyKey?: string;
}

export interface CreateOrderResult {
  order: Order;
  whatsappUrl: string;
}

export interface PublicOrderTrackingDto {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  items: Array<{
    nameSnapshot: string;
    imageSnapshot?: string;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  statusHistory: OrderStatusHistoryEntry[];
}
