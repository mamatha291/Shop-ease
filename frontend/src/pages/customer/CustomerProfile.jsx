import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function CustomerProfile() {
  const { user, loginUser, showAlert } = useAuth();
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    address: '',
    password: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getCustomerProfile(user.id)
      .then((res) => {
        setForm({
          name: res.data?.name || '',
          mobile: res.data?.mobile || '',
          address: res.data?.address || '',
          password: '',
        });
      })
      .catch((err) => showAlert('error', err.message))
      .finally(() => setLoading(false));
  }, [user.id, showAlert]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanMobile = String(form.mobile).trim();
    if (!/^\d{10,15}$/.test(cleanMobile)) {
      showAlert('error', 'Please enter a valid 10 to 15 digit mobile number');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        mobile: cleanMobile,
        address: form.address.trim(),
      };
      if (form.password.trim()) {
        payload.password = form.password;
      }
      const res = await api.updateCustomerProfile(user.id, payload);
      loginUser({ ...user, name: res.data.name });
      setForm((prev) => ({ ...prev, password: '' }));
      showAlert('success', 'Profile updated successfully');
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
          <h1 className="page-title">Manage Your Profile</h1>
          <p className="page-subtitle">Update your personal information and delivery details</p>
        </div>
        <Link to="/customer/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Dashboard
        </Link>
      </div>

      <div className="auth-card" style={{ maxWidth: 600, marginTop: '1rem' }}>
        {loading ? (
          <p>Loading profile...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="mobile">Mobile Number</label>
              <input
                type="tel"
                id="mobile"
                className="form-control"
                inputMode="numeric"
                placeholder="10-digit mobile number"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                rows={4}
                className="form-control"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                className="form-control"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Leave blank if you don't want to update"
              />
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <i className="fas fa-save"></i> {saving ? 'Updating...' : 'Update Profile'}
              </button>
              <Link to="/customer/home" className="btn btn-secondary">
                Back to Dashboard
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
