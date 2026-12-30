import { Category } from './category';

export interface ProductImage {
  url: string;
  publicId: string;
  alt?: string;
}

export interface CustomizationField {
  label: string;
  type: 'text' | 'textarea' | 'select';
  required: boolean;
  options?: string[];
  maxLength?: number;
}

export type PricingType = 'fixed' | 'price_on_request';

export interface Product {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  category: Pick<Category, '_id' | 'name' | 'slug'> | string;
  images: ProductImage[];
  pricingType: PricingType;
  price?: number;
  compareAtPrice?: number;
  stock: number;
  sku?: string;
  isCustomizable: boolean;
  customizationFields: CustomizationField[];
  tags: string[];
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
