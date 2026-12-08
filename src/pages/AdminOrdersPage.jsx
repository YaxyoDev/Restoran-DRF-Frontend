import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../api/endpoints';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { formatDate, formatPrice } from '../utils/format';

const STATUS_OPTIONS = ['yangi', 'tayyorlanmoqda', 'bekor_qilindi'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listOrders();
      setOrders(res?.results || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    setError('');
    try {
      await adminApi.updateOrderStatus(id, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o))
      );
    } catch (err) {
      setError(err.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-background">Orders Management</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Monitor incoming customer orders and update kitchen preparation statuses.
        </p>
      </header>

      {error && (
        <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-4 py-3 font-body text-body-md">
          {error}
        </div>
      )}

      <div className="bg-surface border border-outline-variant rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Order ID</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">User</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Total</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Payment</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Created</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Status</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center font-body text-body-md text-muted">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center font-body text-body-md text-muted">
                  No orders in the system yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-background transition-colors duration-state-change"
                >
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      #{order.id}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-mono text-body-sm text-on-surface-variant">
                      {order.user}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="font-label text-label-lg text-on-surface tabular-nums">
                      {formatPrice(order.total_price)}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <PaymentStatusBadge isPaid={order.is_paid} />
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                      {formatDate(order.created_at)}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <select
                        aria-label={`Status for order ${order.id}`}
                        value={order.status || 'yangi'}
                        disabled={updatingId === order.id}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="rounded border border-outline-variant bg-surface px-2.5 py-1 font-label text-label-sm text-on-surface focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
