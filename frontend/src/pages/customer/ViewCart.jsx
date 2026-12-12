import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { handleImgError } from '../../utils/imageFallback';

export default function ViewCart() {
  const { user, showAlert } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getCart(user.id);
      setItems(res.data?.items || []);
      setTotalAmount(res.data?.totalAmount || 0);
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [user.id, showAlert]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleIncrease = async (itemId) => {
    try {
      await api.increaseCartItem(user.id, itemId);
      showAlert('success', 'Quantity increased');
      loadCart();
    } catch (err) {
      showAlert('error', err.message);
    }
  };

  const handleDecrease = async (itemId) => {
    try {
      await api.decreaseCartItem(user.id, itemId);
      showAlert('success', 'Quantity updated');
      loadCart();
    } catch (err) {
      showAlert('error', err.message);
    }
  };

  const handleProceedToPayment = async () => {
    try {
      const res = await api.checkout(user.id);
      navigate('/customer/payment', { state: { checkout: res.data } });
    } catch (err) {
      showAlert('error', err.message);
      if (err.message.toLowerCase().includes('profile')) {
        navigate('/customer/manage-profile');
      }
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Your Shopping Cart</h1>
          <p className="page-subtitle">Review and manage your selected items</p>
        </div>
        <Link to="/customer/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <i className="fas fa-spinner fa-spin fa-2x" style={{ color: 'var(--primary)' }}></i>
        </div>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <i className="fas fa-shopping-cart fa-3x" style={{ color: 'var(--gray)', marginBottom: 16 }}></i>
          <h3>Your cart is empty</h3>
          <p style={{ color: 'var(--gray)', margin: '8px 0 20px' }}>
            Looks like you haven&apos;t added any products yet.
          </p>
          <Link to="/customer/products" className="btn btn-primary">
            <i className="fas fa-shopping-bag"></i> Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="table-card" style={{ marginBottom: '2rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const unitPrice = item.product?.price ?? item.price;
                  return (
                    <tr key={item.id}>
                      <td>
                        <img
                          src={item.product?.imageUrl}
                          alt={item.product?.name}
                          className="thumb-img"
                          onError={handleImgError}
                        />
                      </td>
                      <td>
                        <strong>{item.product?.name}</strong>
                        <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
                          {item.product?.description}
                        </div>
                      </td>
                      <td>₹{unitPrice}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: '6px 10px' }}
                            onClick={() => handleDecrease(item.id)}
                          >
                            <i className="fas fa-minus"></i>
                          </button>
                          <strong>{item.quantity}</strong>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: '6px 10px' }}
                            onClick={() => handleIncrease(item.id)}
                          >
                            <i className="fas fa-plus"></i>
                          </button>
                        </div>
                      </td>
                      <td><strong>₹{(unitPrice * item.quantity).toFixed(2)}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="card cart-summary-card">
            <h3 style={{ marginBottom: 14 }}>Order Summary</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span>Subtotal:</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span>Shipping:</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>Free</span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', marginBottom: 12 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 700, marginBottom: 18 }}>
              <span>Total:</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/customer/products" className="btn btn-secondary" style={{ flex: 1 }}>
                <i className="fas fa-arrow-left"></i> Shop More
              </Link>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleProceedToPayment}
              >
                <i className="fas fa-credit-card"></i> Pay Now
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
