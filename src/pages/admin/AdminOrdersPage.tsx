import { Eye, X } from 'lucide-react';
import * as React from 'react';
import { OrderStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchAdminOrders, updateAdminOrderStatus } from '@/services/admin.api';
import { Order, OrderStatus } from '@/types/order';
import { getApiErrorMessage } from '@/utils/error';
import { formatINR } from '@/utils/formatCurrency';

const STATUS_OPTIONS: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = React.useState('');
  const [search, setSearch] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [selected, setSelected] = React.useState<Order | null>(null);
  const [nextStatus, setNextStatus] = React.useState<OrderStatus>('pending');
  const [statusNote, setStatusNote] = React.useState('');
  const [adminNote, setAdminNote] = React.useState('');
  const [isUpdating, setIsUpdating] = React.useState(false);

  const loadOrders = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminOrders({
        status: statusFilter || undefined,
        search: search || undefined,
        limit: 30,
      });
      setOrders(res.items);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load orders.'));
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, search]);

  React.useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const openOrder = (order: Order) => {
    setSelected(order);
    setNextStatus(order.status);
    setStatusNote('');
    setAdminNote(order.adminNote || '');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setIsUpdating(true);
    try {
      const updated = await updateAdminOrderStatus(selected._id, {
        status: nextStatus,
        note: statusNote.trim() || undefined,
        adminNote: adminNote.trim() || undefined,
      });
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
      setSelected(updated);
      setStatusNote('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">COD Orders</h1>
        <p className="mt-1 text-sm text-cocoa">Review customer orders, customization details, and delivery progress.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Order ID, name, or phone..."
          className="max-w-xs"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
          className="h-11 rounded-lg border border-sand-border bg-ivory px-3 text-sm"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-terracotta">{error}</p>}

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-xl bg-sand" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-sand-border bg-ivory">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border text-xs text-cocoa">
                <th className="p-4 font-medium">Order ID</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">City</th>
                <th className="p-4 font-medium">Total (COD)</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 text-right font-medium">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="p-4 font-semibold tabular-nums">{order.orderNumber}</td>
                  <td className="p-4">
                    <p className="font-medium text-espresso">{order.customer.name}</p>
                    <p className="text-xs text-cocoa">{order.customer.phone}</p>
                  </td>
                  <td className="p-4 text-cocoa">{order.shippingAddress.city}</td>
                  <td className="p-4 font-medium tabular-nums">{formatINR(order.totalAmount)}</td>
                  <td className="p-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="icon" aria-label="View order" onClick={() => openOrder(order)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/40 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-sand-border bg-ivory p-6 shadow-drawer">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold tabular-nums text-espresso">
                  {selected.orderNumber}
                </h2>
                <p className="text-xs text-cocoa">
                  {selected.customer.name} • {selected.customer.phone}
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label="Close" onClick={() => setSelected(null)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-xl bg-cream p-4">
                <p className="font-semibold text-espresso">Delivery Address</p>
                <p className="mt-1 text-cocoa">
                  {selected.shippingAddress.line1}
                  {selected.shippingAddress.landmark ? `, ${selected.shippingAddress.landmark}` : ''}
                  {`, ${selected.shippingAddress.city}, ${selected.shippingAddress.state} - ${selected.shippingAddress.pincode}`}
                </p>
                {selected.customerNote && (
                  <p className="mt-2 text-xs text-rose-dark">Customer Note: {selected.customerNote}</p>
                )}
              </div>

              <div>
                <p className="font-semibold text-espresso">Items</p>
                <ul className="mt-2 divide-y divide-sand-border rounded-xl border border-sand-border px-4">
                  {selected.items.map((item, idx) => (
                    <li key={idx} className="py-2.5">
                      <div className="flex justify-between font-medium">
                        <span>{item.nameSnapshot} × {item.quantity}</span>
                        <span className="tabular-nums">{formatINR(item.lineTotal)}</span>
                      </div>
                      {item.customizationValues && Object.keys(item.customizationValues).length > 0 && (
                        <p className="mt-1 text-xs text-cocoa">
                          {Object.entries(item.customizationValues)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(' • ')}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <form onSubmit={handleUpdateStatus} className="space-y-3 border-t border-sand-border pt-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ord-status" className="mb-1 block text-xs font-medium">Order Status</label>
                    <select
                      id="ord-status"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                      className="h-11 w-full rounded-lg border border-sand-border bg-cream px-3 text-sm"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ord-note" className="mb-1 block text-xs font-medium">Status Update Note</label>
                    <Input
                      id="ord-note"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Optional note for tracking timeline"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="ord-admin-note" className="mb-1 block text-xs font-medium">Internal Admin Note</label>
                  <Input
                    id="ord-admin-note"
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Private store note"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={isUpdating}>
                    {isUpdating ? 'Updating...' : 'Update Order Status'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
