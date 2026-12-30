export type CustomRequestStatus =
  | 'new'
  | 'contacted'
  | 'quoted'
  | 'in_progress'
  | 'completed'
  | 'closed';

export interface ReferenceImage {
  url: string;
  publicId: string;
}

export interface CustomRequest {
  _id: string;
  requestNumber: string;
  customerName: string;
  phone: string;
  whatsapp?: string;
  product?: { _id: string; name: string; slug: string } | string;
  giftType: string;
  occasion?: string;
  budgetRange?: string;
  description: string;
  referenceImages: ReferenceImage[];
  neededByDate?: string;
  quotedPrice?: number;
  status: CustomRequestStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomRequestPayload {
  customerName: string;
  phone: string;
  whatsapp?: string;
  productId?: string;
  giftType: string;
  occasion?: string;
  budgetRange?: string;
  description: string;
  referenceImages?: ReferenceImage[];
  neededByDate?: string;
}
