export interface StoreSettings {
  _id: string;
  storeName: string;
  address: string;
  whatsappNumber: string;
  instagramUrl: string;
  supportEmail?: string;
  deliveryCharge: number;
  freeDeliveryThreshold: number;
  codEnabled: boolean;
  announcementText?: string;
  isStoreOpen: boolean;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'manager' | 'user';
}
