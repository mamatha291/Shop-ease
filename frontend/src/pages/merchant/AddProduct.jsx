import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = [
  'Baby & Pediatric',
  'Medicine',
  'Nutrition & Supplements',
  'Skincare',
  'Medical Devices',
  'Electronics',
  'Fashion',
  'Grocery',
  'Kitchen',
  'Furniture',
];

export default function AddProduct() {
  const { user, showAlert } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    imageUrl: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setImageFile(file || null);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(form.imageUrl || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile && !form.imageUrl.trim()) {
      showAlert('error', 'Please select an image file or provide an image URL');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('description', form.description.trim());
      fd.append('price', form.price);
      fd.append('stock', form.stock);
      fd.append('category', form.category);
      if (imageFile) fd.append('image', imageFile);
      if (form.imageUrl.trim()) fd.append('imageUrl', form.imageUrl.trim());

      await api.addMerchantProductMultipart(user.id, fd);
      showAlert('success', 'Product added successfully (pending admin approval)');
      navigate('/merchant/manage-products');
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Add New Product</h1>
          <p className="page-subtitle">List a product on the ShopEase marketplace</p>
        </div>
        <Link to="/merchant/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Back to Dashboard
        </Link>
      </div>

      <div className="auth-card" style={{ maxWidth: 640, marginTop: '1rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Product Name</label>
            <input
              type="text"
              id="name"
              className="form-control"
              minLength={3}
              maxLength={50}
              placeholder="Enter product name (3-50 chars)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={3}
              className="form-control"
              minLength={15}
              maxLength={255}
              placeholder="Enter product description (15-255 chars)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="price">Price (₹)</label>
              <input
                type="number"
                id="price"
                step="0.01"
                min={1}
                max={100000}
                className="form-control"
                placeholder="1 - 100000"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stock">Stock</label>
              <input
                type="number"
                id="stock"
                min={1}
                max={100}
                className="form-control"
                placeholder="1 - 100"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              className="form-control"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="image">Upload Image</label>
            <input
              type="file"
              id="image"
              accept="image/*"
              className="form-control"
              onChange={handleFileChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="imageUrl">Or Image URL</label>
            <input
              type="url"
              id="imageUrl"
              className="form-control"
              placeholder="https://example.com/product.jpg"
              value={form.imageUrl}
              onChange={(e) => {
                setForm({ ...form, imageUrl: e.target.value });
                if (!imageFile) setPreview(e.target.value);
              }}
            />
          </div>

          {preview && (
            <div style={{ marginBottom: 16, textAlign: 'center' }}>
              <img
                src={preview}
                alt="Preview"
                style={{ maxHeight: 160, borderRadius: 8, border: '1px solid #e2e8f0' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <Link to="/merchant/home" className="btn btn-secondary" style={{ flex: 1 }}>
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
              <i className="fas fa-plus-circle"></i> {saving ? 'Saving...' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
