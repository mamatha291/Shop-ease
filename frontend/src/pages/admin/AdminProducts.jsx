import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { handleImgError } from '../../utils/imageFallback';

export default function AdminProducts() {
  const { showAlert } = useAuth();
  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [rejectTargetId, setRejectTargetId] = useState(null);
  const [reason, setReason] = useState('');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminProducts();
      setProducts(res.data || []);
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleApprove = async (id) => {
    try {
      await api.approveProduct(id);
      showAlert('success', 'Product approved');
      loadProducts();
    } catch (err) {
      showAlert('error', err.message);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTargetId || !reason.trim()) return;
    try {
      await api.rejectProduct(rejectTargetId, reason.trim());
      showAlert('success', 'Product rejected');
      setRejectTargetId(null);
      setReason('');
      loadProducts();
    } catch (err) {
      showAlert('error', err.message);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
    if (!q) return true;
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Approvals</h1>
          <p className="page-subtitle">
            Showing {filtered.length} of {products.length} total listings
          </p>
        </div>
        <Link to="/admin/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Dashboard
        </Link>
      </div>

      <div className="filter-bar">
        <div className="category-chips" style={{ marginBottom: 0 }}>
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              type="button"
              className={`cat-chip ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="input-wrapper search-wrapper">
          <i className="fas fa-search input-icon"></i>
          <input
            type="text"
            placeholder="Search listings or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingRight: 14 }}
          />
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <i className="fas fa-spinner fa-spin fa-2x" style={{ color: 'var(--primary)' }}></i>
        </div>
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Description</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={product.imageUrl} alt={product.name} className="thumb-img" onError={handleImgError} />
                      <strong>{product.name}</strong>
                    </div>
                  </td>
                  <td style={{ maxWidth: 230, color: 'var(--slate-500)' }}>{product.description}</td>
                  <td><span className="product-cat-pill">{product.category}</span></td>
                  <td><strong>₹{product.price}</strong></td>
                  <td>{product.stock}</td>
                  <td>
                    <span className={`status-badge status-${product.status}`}>
                      {product.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {product.status !== 'APPROVED' && (
                        <button
                          type="button"
                          className="btn btn-success"
                          style={{ padding: '6px 12px' }}
                          onClick={() => handleApprove(product.id)}
                        >
                          <i className="fas fa-check"></i> Approve
                        </button>
                      )}
                      {product.status !== 'REJECTED' && (
                        <button
                          type="button"
                          className="btn btn-danger"
                          style={{ padding: '6px 12px' }}
                          onClick={() => {
                            setRejectTargetId(product.id);
                            setReason('');
                          }}
                        >
                          <i className="fas fa-times"></i> Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectTargetId && (
        <div className="modal-overlay" onClick={() => setRejectTargetId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Rejection Reason</h3>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '4px 10px' }}
                onClick={() => setRejectTargetId(null)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleRejectSubmit}>
              <div className="form-group">
                <label htmlFor="reason">Please provide a reason for rejection:</label>
                <input
                  type="text"
                  id="reason"
                  className="form-control"
                  placeholder="Enter rejection reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRejectTargetId(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger">
                  <i className="fas fa-paper-plane"></i> Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
