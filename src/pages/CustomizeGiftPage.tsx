import { CheckCircle2, ImagePlus, MessageCircle, Sparkles, X } from 'lucide-react';
import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { submitCustomRequest, uploadCustomReferenceImage } from '@/services/customRequest.api';
import { CustomRequest, ReferenceImage } from '@/types/customRequest';
import { getApiErrorMessage } from '@/utils/error';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export default function CustomizeGiftPage() {
  const [searchParams] = useSearchParams();
  const { settings } = useStoreSettings();

  const initialProductId = searchParams.get('product') || undefined;
  const initialGiftType = searchParams.get('name') || '';

  const [customerName, setCustomerName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [whatsapp, setWhatsapp] = React.useState('');
  const [giftType, setGiftType] = React.useState(initialGiftType);
  const [occasion, setOccasion] = React.useState('');
  const [budgetRange, setBudgetRange] = React.useState('');
  const [neededByDate, setNeededByDate] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [referenceImages, setReferenceImages] = React.useState<ReferenceImage[]>([]);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState<CustomRequest | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (referenceImages.length >= 5) {
      setError('You can attach up to 5 reference images.');
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const uploaded = await uploadCustomReferenceImage(file);
      setReferenceImages((prev) => [...prev, uploaded]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to upload reference image.'));
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const created = await submitCustomRequest({
        customerName: customerName.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || undefined,
        productId: initialProductId,
        giftType: giftType.trim(),
        occasion: occasion.trim() || undefined,
        budgetRange: budgetRange.trim() || undefined,
        neededByDate: neededByDate || undefined,
        description: description.trim(),
        referenceImages,
      });
      setSubmitted(created);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to submit your custom gift request.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    const waUrl = buildWhatsAppInquiryUrl(
      `Hello Gift & more! I submitted custom gift request ${submitted.requestNumber} for "${submitted.giftType}".`,
      settings.whatsappNumber
    );

    return (
      <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-sand-border bg-ivory p-8 text-center shadow-card">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage/15 text-sage">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-espresso">
            Custom Request Received
          </h1>
          <p className="mt-2 text-sm text-cocoa">
            Reference ID:{' '}
            <strong className="font-semibold text-espresso">{submitted.requestNumber}</strong>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-cocoa">
            Our team at Nemji Market, Ranoli will review your request and reach out with design ideas and a price quote.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={waUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="whatsapp" size="lg">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Share Details on WhatsApp
              </Button>
            </a>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                setSubmitted(null);
                setDescription('');
                setReferenceImages([]);
              }}
            >
              Submit Another Request
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-sand-border pb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-rose-dark">
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          Bespoke Studio
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Customize a Gift
        </h1>
        <p className="mt-2 text-sm text-cocoa">
          Tell us what you envision—personalized photo frames, custom hampers, engraved keepsakes, or bulk event gifts.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-2xl border border-sand-border bg-ivory p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="cr-name" className="mb-1.5 block text-sm font-medium text-espresso">
              Your Name <span className="text-terracotta">*</span>
            </label>
            <Input
              id="cr-name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g., Priya Sharma"
            />
          </div>

          <div>
            <label htmlFor="cr-phone" className="mb-1.5 block text-sm font-medium text-espresso">
              Mobile Number (10 digits) <span className="text-terracotta">*</span>
            </label>
            <Input
              id="cr-phone"
              type="tel"
              required
              pattern="[6-9][0-9]{9}"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="cr-whatsapp" className="mb-1.5 block text-sm font-medium text-espresso">
              WhatsApp Number (if different)
            </label>
            <Input
              id="cr-whatsapp"
              type="tel"
              pattern="[6-9][0-9]{9}"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Optional 10-digit number"
            />
          </div>

          <div>
            <label htmlFor="cr-gifttype" className="mb-1.5 block text-sm font-medium text-espresso">
              Gift Type <span className="text-terracotta">*</span>
            </label>
            <Input
              id="cr-gifttype"
              required
              value={giftType}
              onChange={(e) => setGiftType(e.target.value)}
              placeholder="e.g., Custom Photo Frame, Birthday Hamper"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="cr-occasion" className="mb-1.5 block text-sm font-medium text-espresso">
              Occasion
            </label>
            <Input
              id="cr-occasion"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              placeholder="Birthday, Anniversary..."
            />
          </div>

          <div>
            <label htmlFor="cr-budget" className="mb-1.5 block text-sm font-medium text-espresso">
              Budget Range
            </label>
            <Input
              id="cr-budget"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              placeholder="e.g., ₹500 – ₹1,500"
            />
          </div>

          <div>
            <label htmlFor="cr-date" className="mb-1.5 block text-sm font-medium text-espresso">
              Needed By Date
            </label>
            <Input
              id="cr-date"
              type="date"
              value={neededByDate}
              onChange={(e) => setNeededByDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cr-desc" className="mb-1.5 block text-sm font-medium text-espresso">
            Customization Details <span className="text-terracotta">*</span>
          </label>
          <textarea
            id="cr-desc"
            required
            minLength={10}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe names, text, colors, photos, or packaging preferences..."
            className="w-full rounded-lg border border-sand-border bg-ivory px-3.5 py-2.5 text-sm text-espresso placeholder:text-cocoa/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
          />
        </div>

        <div>
          <label htmlFor="cr-image" className="mb-1.5 block text-sm font-medium text-espresso">
            Reference Photo (optional, max 5MB)
          </label>
          <label
            htmlFor="cr-image"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-sand-border bg-cream px-4 py-2.5 text-sm font-medium text-espresso hover:bg-sand/60"
          >
            <ImagePlus className="h-4 w-4 text-rose-dark" aria-hidden="true" />
            {isUploading ? 'Uploading image...' : 'Upload Reference Image'}
            <input
              id="cr-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isUploading}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          {referenceImages.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {referenceImages.map((img) => (
                <div key={img.publicId} className="relative h-20 w-20 overflow-hidden rounded-lg border border-sand-border">
                  <img src={img.url} alt="Reference" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label="Remove reference image"
                    onClick={() =>
                      setReferenceImages((prev) => prev.filter((i) => i.publicId !== img.publicId))
                    }
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-espresso/80 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-terracotta">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={isSubmitting || isUploading} className="w-full sm:w-auto">
          {isSubmitting ? 'Submitting Request...' : 'Submit Custom Gift Request'}
        </Button>
      </form>
    </section>
  );
}
