import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function PaymentPage() {
  const { user, showAlert } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const checkout = location.state?.checkout;
  const [processing, setProcessing] = useState(false);

  if (!checkout) {
    return (
      <div className="page-container">
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No active checkout session</h3>
          <p style={{ color: 'var(--gray)', margin: '8px 0 18px' }}>
            Please review your cart and proceed to payment from there.
          </p>
          <Link to="/customer/cart" className="btn btn-primary">
            Go to Cart
          </Link>
        </div>
      </div>
    );
  }

  const finalizeOrder = async (razorpayPaymentId = '') => {
    setProcessing(true);
    try {
      await api.confirmPayment(user.id, checkout.orderId, razorpayPaymentId);
      showAlert('success', 'Payment successful and order placed!');
      navigate('/customer/order-history');
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleRazorpay = () => {
    if (window.Razorpay && checkout.razorpayKey && checkout.razorpayOrderId) {
      const options = {
        key: checkout.razorpayKey,
        amount: String(checkout.amountInPaise),
        currency: 'INR',
        name: 'ShopEase',
        description: `Payment for Order #${checkout.orderId}`,
        image: '/images/logo.png',
        order_id: checkout.razorpayOrderId,
        handler: function (response) {
          finalizeOrder(response.razorpay_payment_id);
        },
        prefill: {
          name: checkout.customerName || user.name,
          email: checkout.customerEmail || user.email,
          contact: String(checkout.mobile || ''),
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          },
        },
        theme: { color: '#0f766e' },
      };
      setProcessing(true);
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function () {
        setProcessing(false);
        showAlert('error', 'Payment failed or was cancelled.');
      });
      rzp.open();
    } else {
      finalizeOrder();
    }
  };

  return (
    <div className="page-container">
      <div className="auth-card" style={{ maxWidth: 620 }}>
        <div className="auth-header">
          <h2>Confirm Your Order</h2>
          <p>Please verify your delivery details before proceeding to payment</p>
        </div>

        <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 10, marginBottom: 16 }}>
          <div style={{ marginBottom: 12 }}>
            <strong><i className="fas fa-receipt"></i> Order ID:</strong> #{checkout.orderId}
          </div>
          <div style={{ marginBottom: 12 }}>
            <strong><i className="fas fa-mobile-alt"></i> Contact Number:</strong> {checkout.mobile}
          </div>
          <div style={{ marginBottom: 12 }}>
            <strong><i className="fas fa-map-marker-alt"></i> Delivery Address:</strong> {checkout.address}
          </div>
          <div>
            <strong><i className="fas fa-rupee-sign"></i> Total Amount:</strong>{' '}
            <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--secondary)' }}>
              ₹{Number(checkout.amount).toFixed(2)}
            </span>
          </div>
        </div>

        <div
          style={{
            background: '#fef3c7',
            color: '#92400e',
            padding: '12px 16px',
            borderRadius: 8,
            marginBottom: 20,
            display: 'flex',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <i className="fas fa-exclamation-triangle"></i>
          <span>
            Please verify your delivery details. If incorrect, update your profile before paying.
          </span>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/customer/manage-profile" className="btn btn-secondary" style={{ flex: 1 }}>
            <i className="fas fa-user-edit"></i> Update Profile
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={processing}
            onClick={handleRazorpay}
          >
            <i className="fas fa-credit-card"></i>{' '}
            {processing ? 'Processing...' : 'Pay with Razorpay'}
          </button>
          <button
            type="button"
            className="btn btn-success"
            style={{ flex: 1 }}
            disabled={processing}
            onClick={() => finalizeOrder('')}
          >
            <i className="fas fa-check"></i> Confirm Test Payment
          </button>
        </div>
      </div>
    </div>
  );
}
