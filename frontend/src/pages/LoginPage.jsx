import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { loginUser, showAlert } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(email, password);
      loginUser(res.data);
      showAlert('success', `Welcome back, ${res.data.name}!`);
      navigate(`/${res.data.role.toLowerCase()}/home`);
    } catch (err) {
      setError(err.message);
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="auth-split">
        <div className="auth-side-panel">
          <div>
            <span className="hero-pill" style={{ marginBottom: '1.5rem' }}>
              <i className="fas fa-bag-shopping"></i> ShopEase Portal
            </span>
            <h2>Sign in to your account</h2>
            <p>
              Access your personalized Customer, Merchant, or Admin workspace from a single login.
            </p>
            <ul className="auth-perk-list">
              <li><i className="fas fa-check-circle"></i> Customers: Browse 160+ products &amp; track orders</li>
              <li><i className="fas fa-check-circle"></i> Merchants: Manage listings &amp; inventory</li>
              <li><i className="fas fa-check-circle"></i> Admins: Approve products &amp; view analytics</li>
            </ul>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Protected by AES encrypted credentials
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-header">
            <h2>Welcome Back</h2>
            <p>Enter your registered email and password</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-wrapper">
                <i className="fas fa-envelope input-icon"></i>
                <input
                  type="email"
                  id="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <i className="fas fa-lock input-icon"></i>
                <input
                  type={showPw ? 'text' : 'password'}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <i
                  className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'} password-toggle`}
                  onClick={() => setShowPw((v) => !v)}
                ></i>
              </div>
            </div>

            {error && <span className="error-text" style={{ marginBottom: 12 }}>{error}</span>}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'} <i className="fas fa-arrow-right"></i>
            </button>

            <div style={{ textAlign: 'center', marginTop: 22, color: 'var(--slate-500)', fontSize: '0.9rem' }}>
              New to ShopEase? Register as{' '}
              <Link to="/customer/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
                Customer
              </Link>
              {' · '}
              <Link to="/merchant/register" style={{ color: 'var(--merchant)', fontWeight: 600, textDecoration: 'none' }}>
                Merchant
              </Link>
              {' · '}
              <Link to="/admin/register" style={{ color: 'var(--admin)', fontWeight: 600, textDecoration: 'none' }}>
                Admin
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
