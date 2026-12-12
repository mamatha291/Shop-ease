import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function AdminOrders() {
  const { showAlert } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminOrders();
      setOrders(res.data || []);
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    if (!newStatus) return;
    try {
      await api.updateOrderStatus(orderId, newStatus);
      showAlert('success', 'Order status updated');
      loadOrders();
    } catch (err) {
      showAlert('error', err.message);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Order Management</h1>
          <p className="page-subtitle">View and update customer order statuses</p>
        </div>
        <Link to="/admin/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <i className="fas fa-spinner fa-spin fa-2x" style={{ color: 'var(--primary)' }}></i>
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No orders present yet</h3>
        </div>
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>#{order.id}</strong></td>
                  <td>{order.customer?.name || 'Customer'}</td>
                  <td>
                    {order.creationTime
                      ? new Date(order.creationTime).toLocaleDateString()
                      : '-'}
                  </td>
                  <td><strong>₹{Number(order.totalAmount).toFixed(2)}</strong></td>
                  <td>
                    <span className={`status-badge status-${order.orderStatus}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td>
                    <select
                      className="form-control"
                      style={{ width: 'auto' }}
                      defaultValue=""
                      onChange={(e) => {
                        handleStatusChange(order.id, e.target.value);
                        e.target.value = '';
                      }}
                    >
                      <option value="">Change Status</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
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
