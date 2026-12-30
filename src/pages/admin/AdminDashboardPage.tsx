import { AlertTriangle, IndianRupee, Package, ShoppingBag, Sparkles } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { OrderStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { AdminAnalytics, fetchAdminAnalytics } from '@/services/admin.api';
import { getApiErrorMessage } from '@/utils/error';
import { formatINR } from '@/utils/formatCurrency';

export default function AdminDashboardPage() {
  const [data, setData] = React.useState<AdminAnalytics | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadAnalytics = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminAnalytics();
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard analytics.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-sand" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-sand" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-sand-border bg-ivory p-6 text-center">
        <p className="text-sm text-terracotta">{error}</p>
        <Button className="mt-4" onClick={() => void loadAnalytics()}>
          Retry
        </Button>
      </div>
    );
  }

  const { kpis, lowStockProducts, recentOrders } = data;

  const cards = [
    {
      label: 'Delivered COD Revenue',
      value: formatINR(kpis.deliveredRevenue),
      sub: `${formatINR(kpis.pipelineRevenue)} in pipeline`,
      icon: IndianRupee,
    },
    {
      label: 'Total Orders',
      value: String(kpis.totalOrders),
      sub: `${kpis.pendingOrders} active / pending`,
      icon: ShoppingBag,
    },
    {
      label: 'Active Products',
      value: String(kpis.activeProducts),
      sub: `${kpis.totalProducts} total in catalog`,
      icon: Package,
    },
    {
      label: 'Custom Requests',
      value: String(kpis.pendingCustomRequests),
      sub: 'New or awaiting quote',
      icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">Dashboard</h1>
        <p className="mt-1 text-sm text-cocoa">Overview of Gift &amp; more orders, inventory, and inquiries.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-sand-border bg-ivory p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-cocoa">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-rose-dark" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-espresso">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-cocoa">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-sand-border bg-ivory p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-sand-border pb-3">
            <h2 className="font-serif text-xl font-semibold text-espresso">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-medium text-rose-dark hover:underline">
              View all
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-6 text-sm text-cocoa">No orders placed yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-sand-border text-xs text-cocoa">
                    <th className="py-2 pr-3 font-medium">Order</th>
                    <th className="py-2 pr-3 font-medium">Customer</th>
                    <th className="py-2 pr-3 font-medium">Total</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border">
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-2.5 pr-3 font-medium tabular-nums">{order.orderNumber}</td>
                      <td className="py-2.5 pr-3 text-cocoa">{order.customer.name}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{formatINR(order.totalAmount)}</td>
                      <td className="py-2.5">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-sand-border bg-ivory p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-sand-border pb-3">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-espresso">
              <AlertTriangle className="h-4 w-4 text-amber" aria-hidden="true" />
              Low Stock Alerts
            </h2>
            <Link to="/admin/products" className="text-xs font-medium text-rose-dark hover:underline">
              Manage
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="py-6 text-sm text-cocoa">All active products have healthy stock.</p>
          ) : (
            <ul className="mt-3 divide-y divide-sand-border text-sm">
              {lowStockProducts.map((p) => (
                <li key={p._id} className="flex items-center justify-between py-2.5">
                  <span className="truncate pr-3 font-medium text-espresso">{p.name}</span>
                  <span className="shrink-0 tabular-nums text-xs font-semibold text-amber">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
