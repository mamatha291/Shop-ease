import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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

export default function EditProduct() {
  const { id } = useParams();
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getMerchantProduct(user.id, id)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name || '',
          description: p.description || '',
          price: p.price ?? '',
          stock: p.stock ?? '',
          category: p.category || '',
          imageUrl: p.imageUrl || '',
        });
        setPreview(p.imageUrl || '');
      })
      .catch((err) => showAlert('error', err.message))
      .finally(() => setLoading(false));
  }, [user.id, id, showAlert]);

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

      await api.updateMerchantProductMultipart(user.id, id, fd);
      showAlert('success', 'Product updated successfully');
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
          <h1 className="page-title">Update Product</h1>
          <p className="page-subtitle">Modify product details and inventory</p>
        </div>
        <Link to="/merchant/manage-products" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Back to Products
        </Link>
      </div>

      <div className="auth-card" style={{ maxWidth: 640, marginTop: '1rem' }}>
        {loading ? (
          <p>Loading product...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Product Name</label>
              <input
                type="text"
                id="name"
                className="form-control"
                minLength={3}
                maxLength={50}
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
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>

            {preview && (
              <div style={{ marginBottom: 14, textAlign: 'center' }}>
                <img
                  src={preview}
                  alt="Product preview"
                  style={{ maxHeight: 160, borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="image">Choose New Image (optional)</label>
              <input
                type="file"
                id="image"
                accept="image/*"
                className="form-control"
                onChange={handleFileChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="imageUrl">Image URL</label>
              <input
                type="url"
                id="imageUrl"
                className="form-control"
                value={form.imageUrl}
                onChange={(e) => {
                  setForm({ ...form, imageUrl: e.target.value });
                  if (!imageFile) setPreview(e.target.value);
                }}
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
                  min={0}
                  max={100}
                  className="form-control"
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

            <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
              <i className="fas fa-save"></i> {saving ? 'Updating...' : 'Update Product'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
