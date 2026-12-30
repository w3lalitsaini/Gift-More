const DEFAULT_WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '918233277125';

export function buildWhatsAppInquiryUrl(message: string, phoneNumber?: string): string {
  const digits = (phoneNumber || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildProductInquiryMessage(productName: string, productUrl?: string): string {
  const lines = [
    `Hello Gift & more! I would like to inquire about:`,
    `*${productName}*`,
  ];
  if (productUrl) {
    lines.push(productUrl);
  }
  return lines.join('\n');
}
