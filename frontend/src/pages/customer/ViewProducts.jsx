import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { handleImgError } from '../../utils/imageFallback';

export default function ViewProducts() {
  const { user, showAlert } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState('name_asc');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getCustomerProducts({ category, sort, search });
      setProducts(res.data || []);
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [category, sort, search, showAlert]);

  useEffect(() => {
    const paramCategory = searchParams.get('category') || '';
    const paramSearch = searchParams.get('search') || '';
    setCategory(paramCategory);
    setSearch(paramSearch);
    setSearchInput(paramSearch);
  }, [searchParams]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const selectCategory = (cat) => {
    setCategory(cat);
    if (cat) {
      setSearchParams({ category: cat });
    } else {
      setSearchParams({});
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const handleAddToCart = async (productId) => {
    setAddingId(productId);
    try {
      const res = await api.addToCart(user.id, productId);
      showAlert('success', res.message || 'Added to cart');
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Catalog</h1>
          <p className="page-subtitle">
            Showing {products.length} {category ? `in ${category}` : 'approved products'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          >
            <i className="fas fa-th-large"></i>
          </button>
          <button
            type="button"
            className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('list')}
            title="List View"
          >
            <i className="fas fa-list"></i>
          </button>
          <Link to="/customer/cart" className="btn btn-success">
            <i className="fas fa-shopping-cart"></i> View Cart
          </Link>
        </div>
      </div>

      {/* Category Chips */}
      <div className="category-chips">
        <button
          type="button"
          className={`cat-chip ${category === '' ? 'active' : ''}`}
          onClick={() => selectCategory('')}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            className={`cat-chip ${category === cat ? 'active' : ''}`}
            onClick={() => selectCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Sort Bar */}
      <div className="filter-bar">
        <form onSubmit={handleSearch} className="filter-search-form">
          <div className="input-wrapper search-wrapper">
            <i className="fas fa-search input-icon"></i>
            <input
              type="text"
              placeholder="Search medicines, skincare, baby care..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {(category || search) && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                selectCategory('');
                setSearch('');
                setSearchInput('');
              }}
            >
              Reset
            </button>
          )}
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <label htmlFor="sort" style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--slate-600)' }}>
            Sort:
          </label>
          <select
            id="sort"
            className="form-control"
            style={{ width: 'auto' }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="name_asc">Name (A-Z)</option>
            <option value="name_desc">Name (Z-A)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
          <i className="fas fa-spinner fa-spin fa-2x" style={{ color: 'var(--primary)' }}></i>
          <p style={{ marginTop: 12, color: 'var(--slate-500)' }}>Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
          <h3>No matching products found</h3>
          <p style={{ color: 'var(--slate-500)', marginTop: 8 }}>
            Try another search keyword or clear your category filter.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="products-grid">
          {products.map((product) => (
            <div className="product-card" key={product.id}>
              <div className="product-img-frame">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  onError={handleImgError}
                />
                <span className={`stock-pill-overlay ${product.stock > 0 ? 'in' : 'out'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
                </span>
              </div>
              <div className="product-card-body">
                <span className="product-cat-pill" style={{ alignSelf: 'flex-start' }}>
                  {product.category}
                </span>
                <h3 className="product-card-title">{product.name}</h3>
                <p className="product-card-desc">{product.description}</p>
                <div className="product-meta">
                  <span className="product-price">₹{product.price}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  disabled={product.stock <= 0 || addingId === product.id}
                  onClick={() => handleAddToCart(product.id)}
                >
                  <i className="fas fa-cart-plus"></i>{' '}
                  {product.stock <= 0
                    ? 'Out of Stock'
                    : addingId === product.id
                    ? 'Adding...'
                    : 'Add to Cart'}
                </button>
              </div>
            </div>
          ))}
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
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={product.imageUrl} alt={product.name} className="thumb-img" onError={handleImgError} />
                      <strong>{product.name}</strong>
                    </div>
                  </td>
                  <td style={{ maxWidth: 280, color: 'var(--slate-500)' }}>{product.description}</td>
                  <td><span className="product-cat-pill">{product.category}</span></td>
                  <td><strong>₹{product.price}</strong></td>
                  <td>{product.stock}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={product.stock <= 0 || addingId === product.id}
                      onClick={() => handleAddToCart(product.id)}
                    >
                      <i className="fas fa-cart-plus"></i> Add
                    </button>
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
