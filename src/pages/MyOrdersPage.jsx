import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../api/endpoints';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { formatDate, formatPrice } from '../utils/format';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionId, setActionId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await ordersApi.list();
      setOrders(res?.results || []);
    } catch (err) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handlePay = async (id) => {
    setActionId(id);
    setError('');
    try {
      await ordersApi.pay(id);
      await loadOrders();
      if (selectedOrder?.id === id) {
        const fresh = await ordersApi.retrieve(id);
        setSelectedOrder(fresh);
      }
    } catch (err) {
      setError(err.message || 'Payment failed');
    } finally {
      setActionId(null);
    }
  };

  const handleCancel = async (id) => {
    setActionId(id);
    setError('');
    try {
      await ordersApi.cancel(id);
      await loadOrders();
      if (selectedOrder?.id === id) {
        setSelectedOrder(null);
      }
    } catch (err) {
      setError(err.message || 'Cancellation failed');
    } finally {
      setActionId(null);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-background">My Orders</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Track preparation status, settle unpaid orders, or inspect item breakdowns.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            restaurant_menu
          </span>
          <span className="font-label text-label-lg">Order More</span>
        </Link>
      </div>

      {error && (
        <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-4 py-3 font-body text-body-md">
          {error}
        </div>
      )}

      <div className="bg-surface border border-outline-variant rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant whitespace-nowrap">
                <span className="font-label text-label-md">Order ID</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant whitespace-nowrap">
                <span className="font-label text-label-md">Date</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Items</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant whitespace-nowrap">
                <span className="font-label text-label-md">Total</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant whitespace-nowrap">
                <span className="font-label text-label-md">Payment</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant whitespace-nowrap">
                <span className="font-label text-label-md">Status</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-right text-on-surface-variant whitespace-nowrap">
                <span className="font-label text-label-md">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center font-body text-body-md text-muted">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center font-body text-body-md text-muted">
                  You have no orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const isCancelled = order.status === 'bekor_qilindi';
                const canAct = !isCancelled && actionId !== order.id;

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-background transition-colors duration-state-change"
                  >
                    <td className="px-5 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="font-mono text-mono-md text-primary hover:underline tabular-nums cursor-pointer"
                      >
                        #{order.id}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-on-surface-variant whitespace-nowrap">
                      <span className="font-body text-body-md tabular-nums">
                        {formatDate(order.created_at)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-on-surface">
                      <span className="font-body text-body-md">
                        {order.items?.length
                          ? order.items
                              .map((i) => `${i.dish_name || `Dish #${i.dish}`} × ${i.quantity}`)
                              .join(', ')
                          : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-on-surface whitespace-nowrap">
                      <span className="font-label text-label-lg tabular-nums">
                        {formatPrice(order.total_price)}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <PaymentStatusBadge isPaid={order.is_paid} />
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {!order.is_paid && !isCancelled && (
                          <button
                            type="button"
                            disabled={!canAct}
                            onClick={() => handlePay(order.id)}
                            className="px-3 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                          >
                            Pay Now
                          </button>
                        )}
                        {!isCancelled && (
                          <button
                            type="button"
                            disabled={!canAct}
                            onClick={() => handleCancel(order.id)}
                            className="px-3 py-1.5 rounded border border-outline-variant bg-surface text-status-cancelled-text hover:bg-status-cancelled-bg disabled:opacity-60 font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                          >
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded-xl max-w-lg w-full p-6 flex flex-col gap-5 shadow-lg"
          >
            <header className="flex items-center justify-between border-b border-outline-variant pb-4">
              <div className="flex items-center gap-3">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Order #{selectedOrder.id}
                </h2>
                <OrderStatusBadge status={selectedOrder.status} />
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
                className="w-9 h-9 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-body-md">
                <span className="text-on-surface-variant">Created</span>
                <span className="text-on-surface tabular-nums">
                  {formatDate(selectedOrder.created_at)}
                </span>
              </div>
              <div className="flex items-center justify-between text-body-md">
                <span className="text-on-surface-variant">Payment</span>
                <PaymentStatusBadge isPaid={selectedOrder.is_paid} />
              </div>

              <div className="mt-2 pt-3 border-t border-outline-variant flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">Items</span>
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-body-md">
                    <span>
                      {item.dish_name || `Dish #${item.dish}`} × {item.quantity}
                    </span>
                    <span className="font-label text-label-md tabular-nums">
                      {formatPrice(item.price)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-outline-variant flex items-center justify-between">
                <span className="font-label text-label-lg">Total</span>
                <span className="font-headline text-headline-md tabular-nums">
                  {formatPrice(selectedOrder.total_price)}
                </span>
              </div>
            </div>

            <footer className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg cursor-pointer"
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  );
}
