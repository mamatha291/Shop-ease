import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const OTP_EMAIL_KEY = (role) => `shopease_otp_email_${role}`;

export default function OtpPage({ role }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logoutUser, showAlert } = useAuth();

  const [email, setEmail] = useState(
    () => location.state?.email || sessionStorage.getItem(OTP_EMAIL_KEY(role)) || ''
  );
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
      sessionStorage.setItem(OTP_EMAIL_KEY(role), location.state.email);
    }
  }, [location.state?.email, role]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (!cleanEmail) {
      setError('Email address is required');
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Please enter a valid 6-digit numeric OTP');
      return;
    }

    setLoading(true);
    try {
      await api.verifyOtp(role, cleanEmail, cleanOtp);
      sessionStorage.removeItem(OTP_EMAIL_KEY(role));
      if (user) {
        logoutUser();
      }
      showAlert('success', 'Account Created Successfully! Please sign in.');
      navigate('/login', { state: { email: cleanEmail } });
    } catch (err) {
      setError(err.message);
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Enter your registered email address first');
      return;
    }
    setError('');
    setResending(true);
    try {
      await api.resendOtp(role, cleanEmail);
      setCooldown(30);
      showAlert('success', `New OTP sent to ${cleanEmail}`);
    } catch (err) {
      setError(err.message);
      showAlert('error', err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="page-container">
      <div className="auth-card">
        <div className="auth-header" style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 12 }}>
            <span className={`role-badge ${role.toLowerCase()}`}>
              <i className="fas fa-envelope-open-text"></i> {role} Verification
            </span>
          </div>
          <h2>Verify Your Email</h2>
          <p>Enter the 6-digit verification code sent to your inbox</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <i className="fas fa-envelope input-icon"></i>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="otp">6-Digit OTP</label>
            <div className="input-wrapper">
              <i className="fas fa-key input-icon"></i>
              <input
                type="text"
                id="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                style={{ letterSpacing: '6px', fontWeight: 700, fontSize: '1.1rem' }}
              />
            </div>
          </div>

          {error && <span className="error-text" style={{ marginBottom: 12 }}>{error}</span>}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            <i className="fas fa-check-circle"></i>{' '}
            {loading ? 'Verifying...' : 'Verify & Activate Account'}
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, gap: 12 }}>
            <Link to={`/${role.toLowerCase()}/register`} style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem' }}>
              &larr; Back to Registration
            </Link>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending || cooldown > 0}
              className="btn"
              style={{
                background: 'var(--slate-100)',
                color: 'var(--slate-700)',
                padding: '6px 12px',
                fontSize: '0.85rem',
              }}
            >
              <i className="fas fa-redo"></i>{' '}
              {resending ? 'Sending...' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
