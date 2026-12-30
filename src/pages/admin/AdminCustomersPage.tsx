import * as React from 'react';
import { AggregatedCustomer, fetchAdminCustomers } from '@/services/admin.api';
import { getApiErrorMessage } from '@/utils/error';
import { formatINR } from '@/utils/formatCurrency';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = React.useState<AggregatedCustomer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetchAdminCustomers()
      .then(setCustomers)
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">Customers</h1>
        <p className="mt-1 text-sm text-cocoa">Directory aggregated from COD orders.</p>
      </div>

      {error && <p className="text-sm text-terracotta">{error}</p>}

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-xl bg-sand" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-sand-border bg-ivory">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border text-xs text-cocoa">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Phone</th>
                <th className="p-4 font-medium">City</th>
                <th className="p-4 font-medium">Orders</th>
                <th className="p-4 font-medium">Total Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="p-4 font-semibold text-espresso">{c.name}</td>
                  <td className="p-4 tabular-nums text-cocoa">{c.phone}</td>
                  <td className="p-4 text-cocoa">{c.city}</td>
                  <td className="p-4 tabular-nums">{c.orderCount}</td>
                  <td className="p-4 font-medium tabular-nums">{formatINR(c.totalSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
