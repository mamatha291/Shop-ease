import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';

const STEPS = ['PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export default function TrackOrder() {
  const { user, showAlert } = useAuth();
  const [orderId, setOrderId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await api.trackOrder(user.id, orderId.trim());
      setResult(res.data);
    } catch (err) {
      setError(err.message);
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = result?.order ? STEPS.indexOf(result.order.orderStatus) : -1;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Track Your Order</h1>
          <p className="page-subtitle">Enter your order ID to inspect live fulfillment progress</p>
        </div>
        <Link to="/customer/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Dashboard
        </Link>
      </div>

      <div className="cards-grid" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
            <i className="fas fa-search"></i> Find Your Order
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="orderId">Order Number</label>
              <input
                type="number"
                id="orderId"
                className="form-control"
                placeholder="e.g. 101001"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              <i className="fas fa-truck"></i> {loading ? 'Searching...' : 'Track Order'}
            </button>
          </form>
          {error && <span className="error-text" style={{ marginTop: 12 }}>{error}</span>}
        </div>

        {result?.order && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: '1.2rem' }}>Order #{result.order.id}</h2>
              <span className={`status-badge status-${result.order.orderStatus}`}>
                {result.order.orderStatus}
              </span>
            </div>

            {result.order.orderStatus !== 'CANCELLED' && (
              <div className="order-stepper">
                {STEPS.map((step, idx) => (
                  <div className={`step-node ${idx <= currentIdx ? 'done' : ''}`} key={step}>
                    <div className="step-circle">
                      {idx <= currentIdx ? <i className="fas fa-check"></i> : idx + 1}
                    </div>
                    <span className="step-label">{step}</span>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gap: 8, marginTop: 14, fontSize: '0.92rem' }}>
              <div>
                <strong>Payment Status:</strong>{' '}
                <span className={`status-badge status-${result.order.paymentStatus}`}>
                  {result.order.paymentStatus}
                </span>
              </div>
              <div>
                <strong>Placed On:</strong>{' '}
                {result.order.creationTime ? new Date(result.order.creationTime).toLocaleString() : '-'}
              </div>
              <div>
                <strong>Total Amount:</strong> ₹{Number(result.order.totalAmount).toFixed(2)}
              </div>
              {result.items?.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <strong>Items:</strong>
                  <ul style={{ marginTop: 6, paddingLeft: 18 }}>
                    {result.items.map((item) => (
                      <li key={item.id}>
                        {item.product?.name} &times; {item.quantity} (₹{item.price})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
