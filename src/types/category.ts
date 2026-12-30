export interface CategoryImage {
  url: string;
  publicId: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: CategoryImage;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
