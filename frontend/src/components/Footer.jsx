import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div className="logo-mark" style={{ width: 36, height: 36, fontSize: '0.95rem' }}>
              <i className="fas fa-bag-shopping"></i>
            </div>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.25rem', fontFamily: 'Plus Jakarta Sans' }}>
              ShopEase
            </span>
          </div>
          <p style={{ fontSize: '0.88rem', color: '#94a3b8', maxWidth: 350, lineHeight: 1.65 }}>
            Trusted healthcare, wellness, and daily essentials curated by verified merchants and reviewed for quality before reaching your doorstep.
          </p>
        </div>

        <div>
          <h4>Account Portals</h4>
          <ul className="footer-links">
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/customer/register">Customer Registration</Link></li>
            <li><Link to="/merchant/register">Merchant Registration</Link></li>
            <li><Link to="/admin/register">Admin Registration</Link></li>
          </ul>
        </div>

        <div>
          <h4>Platform</h4>
          <ul className="footer-links">
            <li><Link to="/customer/products">Browse Catalog</Link></li>
            <li><Link to="/customer/track-orders">Track Order</Link></li>
            <li><a href="http://localhost:8081/swagger-ui.html" target="_blank" rel="noreferrer">API Documentation</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        &copy; {new Date().getFullYear()} ShopEase Healthcare &amp; Commerce. All rights reserved.
      </div>
    </footer>
  );
}
