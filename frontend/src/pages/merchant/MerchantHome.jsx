import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function MerchantHome() {
  const { user } = useAuth();

  const cards = [
    {
      icon: 'fa-plus-circle',
      title: 'Add Product',
      desc: 'List a new product with description, image upload, pricing, and stock.',
      to: '/merchant/add-product',
      btnText: 'Add New Product',
    },
    {
      icon: 'fa-boxes',
      title: 'Manage Products',
      desc: 'View approval status, edit pricing/stock, or remove listings.',
      to: '/merchant/manage-products',
      btnText: 'View Inventory',
    },
    {
      icon: 'fa-user-edit',
      title: 'Manage Profile',
      desc: 'Update your merchant display name and account security credentials.',
      to: '/merchant/profile',
      btnText: 'Edit Profile',
    },
  ];

  return (
    <div className="page-container">
      <div className="dash-banner merchant">
        <div>
          <span className="hero-pill" style={{ marginBottom: 10 }}>
            <i className="fas fa-store"></i> Merchant Workspace
          </span>
          <h1 style={{ fontSize: '2rem', marginBottom: 4 }}>
            Welcome, {user?.name || 'Merchant'}
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>
            Manage your product catalog, track approval status, and grow your sales.
          </p>
          <div className="dash-meta-row">
            <span className="dash-meta-pill"><i className="fas fa-boxes" style={{ color: '#5eead4' }}></i> Live Inventory Control</span>
            <span className="dash-meta-pill"><i className="fas fa-clock" style={{ color: '#93c5fd' }}></i> Admin Approval Tracking</span>
          </div>
        </div>
        <Link to="/merchant/add-product" className="hero-btn-primary">
          <i className="fas fa-plus"></i> Add Product
        </Link>
      </div>

      <div className="cards-grid">
        {cards.map((c) => (
          <div className="card" key={c.to} style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="card-icon-box">
              <i className={`fas ${c.icon}`}></i>
            </div>
            <h3 style={{ marginBottom: 8 }}>{c.title}</h3>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', flex: 1, marginBottom: 18 }}>
              {c.desc}
            </p>
            <Link to={c.to} className="btn btn-primary btn-full">
              {c.btnText} <i className="fas fa-arrow-right"></i>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
