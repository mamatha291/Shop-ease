import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { FullscreenLoader } from '../components/ProtectedRoute.jsx';

// Test-mode Razorpay key - must match Backend/src/main/resources/application.properties (razorpay.key_id)
const RAZORPAY_KEY_ID = 'rzp_test_TLCHCXUjp0CJnA';
const FALLBACK_IMG = 'https://placehold.co/200x200/e2e8f0/64748b?text=No+Image';

export default function CartPage() {
  const { user } = useAuth();
  const { refreshCount } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [paying, setPaying] = useState(false);

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/cart/items');
      setItems(res.data.cart?.products || []);
      setTotal(res.data.cart?.overall_total_price || 0);
    } catch {
      showToast('Could not load your cart.', 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { loadCart(); }, [loadCart]);

  const updateQty = async (productId, quantity) => {
    setBusyId(productId);
    try {
      await api.put('/api/cart/update', { username: user.username, productId, quantity });
      await loadCart();
      refreshCount();
    } catch {
      showToast('Could not update quantity.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const removeItem = async (productId) => {
    setBusyId(productId);
    try {
      await api.delete('/api/cart/delete', { data: { username: user.username, productId } });
      await loadCart();
      refreshCount();
      showToast('Item removed from cart', 'info');
    } catch {
      showToast('Could not remove item.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;
    if (typeof window.Razorpay === 'undefined') {
      showToast('Payment gateway failed to load. Check your internet connection.', 'error');
      return;
    }
    setPaying(true);
    try {
      const cartItems = items.map((it) => ({
        productId: it.product_id,
        quantity: it.quantity,
        price: it.price_per_unit,
      }));
      const createRes = await api.post('/api/payment/create', { totalAmount: total, cartItems });
      const razorpayOrderId = createRes.data;

      const rzp = new window.Razorpay({
        key: RAZORPAY_KEY_ID,
        amount: Math.round(total * 100),
        currency: 'INR',
        name: 'Marketto',
        description: 'Order Payment',
        order_id: razorpayOrderId,
        prefill: { name: user.username },
        theme: { color: '#2563eb' },
        handler: async (response) => {
          try {
            await api.post('/api/payment/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            showToast('Payment successful! Your order has been placed.');
            refreshCount();
            navigate('/orders');
          } catch {
            showToast('Payment verification failed. Contact support if amount was deducted.', 'error');
          }
        },
        modal: {
          ondismiss: () => showToast('Payment cancelled.', 'info'),
        },
      });
      rzp.on('payment.failed', () => showToast('Payment failed. Please try again.', 'error'));
      rzp.open();
    } catch (err) {
      showToast(err.response?.data || 'Could not start checkout.', 'error');
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <FullscreenLoader />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-20 text-center">
          <p className="text-slate-500 mb-4">Your cart is empty.</p>
          <Link to="/" className="inline-block bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div key={item.product_id} className="bg-white rounded-xl border border-slate-200 p-4 flex gap-4">
                <img
                  src={item.image_url || FALLBACK_IMG}
                  onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                  alt={item.name}
                  className="h-24 w-24 rounded-lg object-cover bg-slate-50 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 truncate">{item.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{item.description}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden">
                      <button
                        disabled={busyId === item.product_id}
                        onClick={() => updateQty(item.product_id, item.quantity - 1)}
                        className="px-3 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                      >
                        −
                      </button>
                      <span className="px-4 py-1 text-sm font-medium">{item.quantity}</span>
                      <button
                        disabled={busyId === item.product_id}
                        onClick={() => updateQty(item.product_id, item.quantity + 1)}
                        className="px-3 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">₹{Number(item.total_price).toLocaleString('en-IN')}</p>
                      <button
                        disabled={busyId === item.product_id}
                        onClick={() => removeItem(item.product_id)}
                        className="text-xs text-red-500 hover:underline disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 h-fit sticky top-20">
            <h2 className="font-semibold text-slate-800 mb-3">Order Summary</h2>
            <div className="flex justify-between text-sm text-slate-600 mb-1">
              <span>Items ({items.reduce((s, i) => s + i.quantity, 0)})</span>
              <span>₹{Number(total).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600 mb-3">
              <span>Delivery</span>
              <span className="text-emerald-600 font-medium">FREE</span>
            </div>
            <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-slate-900 text-lg mb-4">
              <span>Total</span>
              <span>₹{Number(total).toLocaleString('en-IN')}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={paying}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              {paying ? 'Starting payment...' : 'Proceed to Pay'}
            </button>
            <p className="text-[11px] text-slate-400 text-center mt-2">Secured by Razorpay (test mode)</p>
          </div>
        </div>
      )}
    </div>
  );
}
