import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { FullscreenLoader } from '../components/ProtectedRoute.jsx';
import { useToast } from '../components/Toast.jsx';

const FALLBACK_IMG = 'https://placehold.co/200x200/e2e8f0/64748b?text=No+Image';

export default function OrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/api/orders');
        setOrders(res.data.products || []);
      } catch {
        showToast('Could not load your orders.', 'error');
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <FullscreenLoader />;

  // Group order items by order_id so each past purchase shows together.
  const grouped = orders.reduce((acc, item) => {
    const key = item.order_id;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const orderIds = Object.keys(grouped);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Orders</h1>

      {orderIds.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-20 text-center">
          <p className="text-slate-500 mb-4">You haven't placed any orders yet.</p>
          <Link to="/" className="inline-block bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orderIds.map((orderId) => {
            const orderItems = grouped[orderId];
            const orderTotal = orderItems.reduce((s, i) => s + Number(i.total_price), 0);
            return (
              <div key={orderId} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">Order ID</p>
                    <p className="text-sm font-mono font-semibold text-slate-700">{orderId}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full">
                      PAID
                    </span>
                    <p className="text-sm font-bold text-slate-800 mt-1">₹{orderTotal.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {orderItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 px-5 py-3">
                      <img
                        src={item.image_url || FALLBACK_IMG}
                        onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                        alt={item.name}
                        className="h-16 w-16 rounded-lg object-cover bg-slate-50 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800 truncate">{item.name}</p>
                        <p className="text-xs text-slate-500">Qty: {item.quantity} × ₹{Number(item.price_per_unit).toLocaleString('en-IN')}</p>
                      </div>
                      <p className="font-semibold text-slate-800">₹{Number(item.total_price).toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
