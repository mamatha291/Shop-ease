import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function MerchantProfile() {
  const { user, loginUser, showAlert } = useAuth();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getMerchantProfile(user.id)
      .then((res) => setName(res.data?.name || ''))
      .catch((err) => showAlert('error', err.message))
      .finally(() => setLoading(false));
  }, [user.id, showAlert]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name };
      if (password.trim()) payload.password = password;
      const res = await api.updateMerchantProfile(user.id, payload);
      loginUser({ ...user, name: res.data.name });
      setPassword('');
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
          <p className="page-subtitle">Update your merchant account information and credentials</p>
        </div>
        <Link to="/merchant/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Dashboard
        </Link>
      </div>

      <div className="auth-card" style={{ maxWidth: 560, marginTop: '1rem' }}>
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank if you don't want to update"
              />
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <Link to="/merchant/home" className="btn btn-secondary" style={{ flex: 1 }}>
                Back to Dashboard
              </Link>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
                <i className="fas fa-save"></i> {saving ? 'Updating...' : 'Update Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
