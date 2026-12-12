import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function OrderHistory() {
  const { user, showAlert } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCustomerOrders(user.id)
      .then((res) => setOrders(res.data || []))
      .catch((err) => showAlert('error', err.message))
      .finally(() => setLoading(false));
  }, [user.id, showAlert]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Your Order History</h1>
          <p className="page-subtitle">View and track all your previous orders</p>
        </div>
        <Link to="/customer/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <i className="fas fa-spinner fa-spin fa-2x" style={{ color: 'var(--primary)' }}></i>
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <i className="fas fa-shopping-cart fa-3x" style={{ color: 'var(--gray)', marginBottom: 14 }}></i>
          <p style={{ marginBottom: 18 }}>You haven&apos;t placed any orders yet.</p>
          <Link to="/customer/products" className="btn btn-primary">
            <i className="fas fa-shopping-bag"></i> Start Shopping
          </Link>
        </div>
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Total Amount</th>
                <th>Order Status</th>
                <th>Payment</th>
                <th>Address</th>
                <th>Mobile</th>
                <th>Products</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>#{order.id}</strong></td>
                  <td>{order.creationTime ? new Date(order.creationTime).toLocaleString() : '-'}</td>
                  <td><strong>₹{Number(order.totalAmount).toFixed(2)}</strong></td>
                  <td>
                    <span className={`status-badge status-${order.orderStatus}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${order.paymentStatus}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td style={{ maxWidth: 180 }}>{order.address}</td>
                  <td>{order.mobile}</td>
                  <td>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {(order.items || []).map((item) => (
                        <li key={item.id} style={{ marginBottom: 6, fontSize: '0.88rem' }}>
                          <strong>{item.product?.name}</strong> (x{item.quantity}) &mdash; ₹
                          {Number(item.price).toFixed(2)}
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
