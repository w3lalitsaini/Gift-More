import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/ToastContext';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import { updateAdminSettings } from '@/services/admin.api';
import { fetchPublicSettings } from '@/services/settings.api';
import { getApiErrorMessage } from '@/utils/error';

export default function AdminSettingsPage() {
  const { admin } = useAdminAuth();
  const { showToast } = useToast();
  const isOwner = admin?.role === 'owner';
  const [storeName, setStoreName] = React.useState('Gift & more');
  const [address, setAddress] = React.useState('');
  const [whatsappNumber, setWhatsappNumber] = React.useState('');
  const [instagramUrl, setInstagramUrl] = React.useState('');
  const [deliveryCharge, setDeliveryCharge] = React.useState('50');
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = React.useState('999');
  const [announcementText, setAnnouncementText] = React.useState('');
  const [codEnabled, setCodEnabled] = React.useState(true);
  const [isStoreOpen, setIsStoreOpen] = React.useState(true);

  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetchPublicSettings()
      .then((s) => {
        setStoreName(s.storeName);
        setAddress(s.address);
        setWhatsappNumber(s.whatsappNumber);
        setInstagramUrl(s.instagramUrl);
        setDeliveryCharge(String(s.deliveryCharge));
        setFreeDeliveryThreshold(String(s.freeDeliveryThreshold));
        setAnnouncementText(s.announcementText || '');
        setCodEnabled(s.codEnabled);
        setIsStoreOpen(s.isStoreOpen);
      })
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setIsSaving(true);
    try {
      await updateAdminSettings({
        storeName: storeName.trim(),
        address: address.trim(),
        whatsappNumber: whatsappNumber.trim(),
        instagramUrl: instagramUrl.trim(),
        deliveryCharge: Number(deliveryCharge) || 0,
        freeDeliveryThreshold: Number(freeDeliveryThreshold) || 0,
        announcementText: announcementText.trim(),
        codEnabled,
        isStoreOpen,
      });
      setMessage('Store settings updated successfully.');
      showToast('Store settings updated.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to save settings.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="h-56 animate-pulse rounded-xl bg-sand" />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">Store Settings</h1>
        <p className="mt-1 text-sm text-cocoa">Configure contact details, COD delivery fees, and store status.</p>
      </div>

      {!isOwner && (
        <p className="rounded-xl border border-gold/50 bg-ivory px-4 py-3 text-xs font-medium text-espresso">
          Only store owners can modify store settings. You have read-only access as a manager.
        </p>
      )}

      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-sand-border bg-ivory p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-name" className="mb-1 block text-sm font-medium">Store Name</label>
            <Input id="st-name" required value={storeName} onChange={(e) => setStoreName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="st-wa" className="mb-1 block text-sm font-medium">WhatsApp Number</label>
            <Input id="st-wa" required value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} />
          </div>
        </div>

        <div>
          <label htmlFor="st-addr" className="mb-1 block text-sm font-medium">Store Address</label>
          <Input id="st-addr" required value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>

        <div>
          <label htmlFor="st-ig" className="mb-1 block text-sm font-medium">Instagram URL</label>
          <Input id="st-ig" type="url" required value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-del" className="mb-1 block text-sm font-medium">Delivery Charge (₹)</label>
            <Input
              id="st-del"
              type="number"
              min={0}
              required
              value={deliveryCharge}
              onChange={(e) => setDeliveryCharge(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="st-free" className="mb-1 block text-sm font-medium">Free Delivery Threshold (₹)</label>
            <Input
              id="st-free"
              type="number"
              min={0}
              required
              value={freeDeliveryThreshold}
              onChange={(e) => setFreeDeliveryThreshold(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="st-ann" className="mb-1 block text-sm font-medium">Top Announcement Banner</label>
          <Input id="st-ann" value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} />
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={codEnabled}
              onChange={(e) => setCodEnabled(e.target.checked)}
              className="h-4 w-4 accent-rose-dark"
            />
            Cash on Delivery Enabled
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={isStoreOpen}
              onChange={(e) => setIsStoreOpen(e.target.checked)}
              className="h-4 w-4 accent-rose-dark"
            />
            Store Accepting Orders
          </label>
        </div>

        {message && <p className="text-sm font-medium text-sage">{message}</p>}
        {error && <p className="text-sm font-medium text-terracotta">{error}</p>}

        <Button type="submit" disabled={!isOwner || isSaving}>
          {isSaving ? 'Saving...' : 'Save Settings'}
        </Button>
      </form>
    </div>
  );
}
