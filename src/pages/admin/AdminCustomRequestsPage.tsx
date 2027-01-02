import { MessageCircle } from 'lucide-react';
import * as React from 'react';
import { CustomRequestStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/ToastContext';
import { fetchAdminCustomRequests, updateAdminCustomRequest } from '@/services/admin.api';
import { CustomRequest, CustomRequestStatus } from '@/types/customRequest';
import { getApiErrorMessage } from '@/utils/error';
import { formatINR } from '@/utils/formatCurrency';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

const REQUEST_STATUSES: CustomRequestStatus[] = [
  'new',
  'contacted',
  'quoted',
  'in_progress',
  'completed',
  'closed',
];

export default function AdminCustomRequestsPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = React.useState<CustomRequest[]>([]);
  const [statusFilter, setStatusFilter] = React.useState('');
  const [draftQuotes, setDraftQuotes] = React.useState<Record<string, string>>({});
  const [draftNotes, setDraftNotes] = React.useState<Record<string, string>>({});
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchAdminCustomRequests({
        status: statusFilter || undefined,
        limit: 30,
      });
      setRequests(res.items);
      const qMap: Record<string, string> = {};
      const nMap: Record<string, string> = {};
      for (const item of res.items) {
        qMap[item._id] = item.quotedPrice !== undefined ? String(item.quotedPrice) : '';
        nMap[item._id] = item.adminNotes || '';
      }
      setDraftQuotes(qMap);
      setDraftNotes(nMap);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const handleUpdate = async (
    id: string,
    payload: { status?: CustomRequestStatus; quotedPrice?: number; adminNotes?: string }
  ) => {
    setSavingId(id);
    try {
      const updated = await updateAdminCustomRequest(id, payload);
      setRequests((prev) => prev.map((r) => (r._id === id ? updated : r)));
      showToast('Custom request updated.');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-espresso">Custom Gift Requests</h1>
          <p className="mt-1 text-sm text-cocoa">Manage bespoke inquiries and Price on Request quotes.</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter custom requests"
          className="h-11 rounded-lg border border-sand-border bg-ivory px-3 text-sm"
        >
          <option value="">All Statuses</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-terracotta">{error}</p>}

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-xl bg-sand" />
      ) : requests.length === 0 ? (
        <p className="rounded-xl border border-sand-border bg-ivory p-6 text-sm text-cocoa">
          No custom gift requests found.
        </p>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req._id}
              className="rounded-xl border border-sand-border bg-ivory p-5 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold tabular-nums text-espresso">
                      {req.requestNumber}
                    </span>
                    <CustomRequestStatusBadge status={req.status} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-espresso">
                    {req.giftType} {req.occasion ? `• ${req.occasion}` : ''}
                  </p>
                  <p className="text-xs text-cocoa">
                    {req.customerName} ({req.phone}) {req.budgetRange ? `• Budget: ${req.budgetRange}` : ''}
                  </p>
                </div>

                <a
                  href={buildWhatsAppInquiryUrl(
                    `Hello ${req.customerName}! Regarding your Gift & more custom request ${req.requestNumber} (${req.giftType}):`,
                    `91${req.whatsapp || req.phone}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="whatsapp" size="sm">
                    <MessageCircle className="h-3.5 w-3.5" />
                    Reply on WhatsApp
                  </Button>
                </a>
              </div>

              <p className="mt-3 text-sm text-cocoa">{req.description}</p>

              {req.referenceImages.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {req.referenceImages.map((img) => (
                    <a key={img.publicId} href={img.url} target="_blank" rel="noopener noreferrer">
                      <img
                        src={img.url}
                        alt="Reference"
                        className="h-16 w-16 rounded-lg border border-sand-border object-cover"
                      />
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-4 grid gap-3 border-t border-sand-border pt-4 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-medium text-cocoa">Status</label>
                  <select
                    aria-label="Update request status"
                    value={req.status}
                    onChange={(e) =>
                      void handleUpdate(req._id, {
                        status: e.target.value as CustomRequestStatus,
                      })
                    }
                    className="h-10 w-full rounded-lg border border-sand-border bg-cream px-3 text-xs font-medium"
                  >
                    {REQUEST_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-medium text-cocoa">
                    Quote (₹) {typeof req.quotedPrice === 'number' ? `• ${formatINR(req.quotedPrice)}` : ''}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={draftQuotes[req._id] ?? ''}
                    onChange={(e) =>
                      setDraftQuotes((prev) => ({ ...prev, [req._id]: e.target.value }))
                    }
                    placeholder="Quote ₹"
                    className="h-10"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="mb-1 block text-xs font-medium text-cocoa">Admin Notes</label>
                  <Input
                    value={draftNotes[req._id] ?? ''}
                    onChange={(e) =>
                      setDraftNotes((prev) => ({ ...prev, [req._id]: e.target.value }))
                    }
                    placeholder="Internal notes or quote details"
                    className="h-10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <Button
                    size="sm"
                    disabled={savingId === req._id}
                    onClick={() => {
                      const rawQuote = draftQuotes[req._id];
                      const parsedQuote =
                        rawQuote !== undefined && rawQuote !== '' ? Number(rawQuote) : undefined;
                      void handleUpdate(req._id, {
                        quotedPrice: parsedQuote,
                        adminNotes: draftNotes[req._id]?.trim() || undefined,
                      });
                    }}
                    className="w-full"
                  >
                    {savingId === req._id ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
