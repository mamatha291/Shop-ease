import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const PASSWORD_REGEX = /^.*(?=.{8,})(?=..*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=]).*$/;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_META = {
  CUSTOMER: {
    title: 'Customer Registration',
    subtitle: 'Create your ShopEase customer account',
    sideTitle: 'Join ShopEase Today',
    sideDesc: 'Shop curated healthcare, wellness, and daily essentials with live order tracking.',
    badgeClass: 'customer',
    icon: 'fa-user',
  },
  MERCHANT: {
    title: 'Merchant Registration',
    subtitle: 'Start selling your products on ShopEase',
    sideTitle: 'Grow Your Storefront',
    sideDesc: 'Publish products, manage stock levels, and reach customers effortlessly.',
    badgeClass: 'merchant',
    icon: 'fa-store',
  },
  ADMIN: {
    title: 'Admin Registration',
    subtitle: 'Create an administrator account',
    sideTitle: 'Platform Operations',
    sideDesc: 'Oversee product approvals, order fulfillment, and revenue analytics.',
    badgeClass: 'admin',
    icon: 'fa-user-shield',
  },
};

export default function RegisterPage({ role }) {
  const meta = ROLE_META[role] || ROLE_META.CUSTOMER;
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const { showAlert } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (form.name.trim().length < 5 || form.name.trim().length > 15) {
      errs.name = 'Name should be 5~15 characters';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }
    if (!PASSWORD_REGEX.test(form.password)) {
      errs.password =
        'Min 8 chars with uppercase, lowercase, number, and special character (@#$%^&+=)';
    }
    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }
    if (!form.terms) {
      errs.terms = 'Please accept Terms and Conditions';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const cleanEmail = form.email.trim().toLowerCase();
    const cleanName = form.name.trim();
    try {
      await api.sendOtp(role, {
        name: cleanName,
        email: cleanEmail,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      sessionStorage.setItem(`shopease_otp_email_${role}`, cleanEmail);
      showAlert('success', 'OTP sent successfully to your email');
      navigate(`/${role.toLowerCase()}/otp`, {
        state: { email: cleanEmail, name: cleanName },
      });
    } catch (err) {
      showAlert('error', err.message);
      setErrors((prev) => ({ ...prev, submit: err.message }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="auth-split">
        <div className="auth-side-panel">
          <div>
            <span className={`role-badge ${meta.badgeClass}`} style={{ marginBottom: '1.5rem' }}>
              <i className={`fas ${meta.icon}`}></i> {role}
            </span>
            <h2>{meta.sideTitle}</h2>
            <p>{meta.sideDesc}</p>
            <ul className="auth-perk-list">
              <li><i className="fas fa-check-circle"></i> Email OTP verification for account security</li>
              <li><i className="fas fa-check-circle"></i> Instant dashboard access after verification</li>
              <li><i className="fas fa-check-circle"></i> Clean, responsive modern interface</li>
            </ul>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Already registered? Sign in on the next step.
          </div>
        </div>

        <div className="auth-form-panel">
          <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
            {[
              { key: 'CUSTOMER', label: 'Customer', icon: 'fa-user' },
              { key: 'MERCHANT', label: 'Merchant', icon: 'fa-store' },
              { key: 'ADMIN', label: 'Admin', icon: 'fa-user-shield' },
            ].map((item) => {
              const active = role === item.key;
              return (
                <Link
                  key={item.key}
                  to={`/${item.key.toLowerCase()}/register`}
                  className="btn"
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    padding: '8px 12px',
                    fontSize: '0.86rem',
                    background: active ? 'var(--primary)' : 'var(--slate-100)',
                    color: active ? '#fff' : 'var(--slate-700)',
                    border: active ? '1px solid var(--primary)' : '1px solid var(--slate-200)',
                  }}
                >
                  <i className={`fas ${item.icon}`}></i> {item.label}
                </Link>
              );
            })}
          </div>
          <div className="auth-header">
            <h2>{meta.title}</h2>
            <p>{meta.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <div className="input-wrapper">
                <i className="fas fa-user input-icon"></i>
                <input
                  type="text"
                  id="name"
                  placeholder="Enter your full name (5-15 chars)"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-wrapper">
                <i className="fas fa-envelope input-icon"></i>
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <i className="fas fa-lock input-icon"></i>
                <input
                  type={showPw ? 'text' : 'password'}
                  id="password"
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <i
                  className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'} password-toggle`}
                  onClick={() => setShowPw((v) => !v)}
                ></i>
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-wrapper">
                <i className="fas fa-lock input-icon"></i>
                <input
                  type={showPw ? 'text' : 'password'}
                  id="confirmPassword"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  required
                />
              </div>
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 500 }}>
                <input
                  type="checkbox"
                  checked={form.terms}
                  onChange={(e) => setForm({ ...form, terms: e.target.checked })}
                />
                <span>I agree to the Terms and Conditions and Privacy Policy</span>
              </label>
              {errors.terms && <span className="error-text">{errors.terms}</span>}
            </div>

            {errors.submit && <span className="error-text" style={{ marginBottom: 12 }}>{errors.submit}</span>}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              <i className="fas fa-user-plus"></i>{' '}
              {loading ? 'Sending OTP...' : 'Create Account'}
            </button>

            <div style={{ textAlign: 'center', marginTop: 20, color: 'var(--slate-500)', fontSize: '0.9rem' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
                Login here
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
