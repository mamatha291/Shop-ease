import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { handleImgError } from '../../utils/imageFallback';

export default function ManageProducts() {
  const { user, showAlert } = useAuth();
  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getMerchantProducts(user.id);
      setProducts(res.data || []);
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [user.id, showAlert]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await api.deleteMerchantProduct(user.id, deleteId);
      showAlert('success', 'Product deleted successfully');
      setDeleteId(null);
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
          <h1 className="page-title">Manage Your Products</h1>
          <p className="page-subtitle">
            Showing {filtered.length} of {products.length} total listings
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/merchant/add-product" className="btn btn-primary">
            <i className="fas fa-plus"></i> Add New Product
          </Link>
          <Link to="/merchant/home" className="btn btn-secondary">
            <i className="fas fa-arrow-left"></i> Dashboard
          </Link>
        </div>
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
            placeholder="Search products or category..."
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
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <h3>No products found</h3>
          <p style={{ color: 'var(--gray)', margin: '8px 0 18px' }}>
            {products.length === 0
              ? "You haven't added any products yet."
              : `No ${statusFilter.toLowerCase()} products found.`}
          </p>
          <Link to="/merchant/add-product" className="btn btn-primary">
            <i className="fas fa-plus"></i> Add New Product
          </Link>
        </div>
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Description</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <img src={product.imageUrl} alt={product.name} className="thumb-img" onError={handleImgError} />
                  </td>
                  <td><strong>{product.name}</strong></td>
                  <td style={{ maxWidth: 240, color: 'var(--gray)' }}>{product.description}</td>
                  <td><strong>₹{product.price}</strong></td>
                  <td>{product.stock}</td>
                  <td><span className="product-cat-pill">{product.category}</span></td>
                  <td>
                    <span className={`status-badge status-${product.status}`}>
                      {product.status}
                    </span>
                    {product.status === 'REJECTED' && product.reason && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--danger)', marginTop: 4 }}>
                        Reason: {product.reason}
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={`/merchant/edit/${product.id}`}
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px' }}
                      >
                        <i className="fas fa-edit"></i> Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '6px 12px' }}
                        onClick={() => setDeleteId(product.id)}
                      >
                        <i className="fas fa-trash"></i> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Confirm Deletion</h3>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '4px 10px' }}
                onClick={() => setDeleteId(null)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <p>Are you sure you want to delete this product? This action cannot be undone.</p>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setDeleteId(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
