import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminHome() {
  const { user } = useAuth();

  const cards = [
    {
      icon: 'fa-check-circle',
      title: 'Approve Products',
      desc: 'Review merchant product listings and approve or reject them with feedback.',
      to: '/admin/products',
      btnText: 'Review Products',
    },
    {
      icon: 'fa-shopping-cart',
      title: 'Manage Orders',
      desc: 'Track customer orders and update processing, shipping, and delivery statuses.',
      to: '/admin/manage-orders',
      btnText: 'Open Orders',
    },
    {
      icon: 'fa-chart-line',
      title: 'Platform Analytics',
      desc: 'Inspect total orders, registered users, catalog size, and delivered revenue.',
      to: '/admin/overview',
      btnText: 'View Overview',
    },
  ];

  return (
    <div className="page-container">
      <div className="dash-banner admin">
        <div>
          <span className="hero-pill" style={{ marginBottom: 10 }}>
            <i className="fas fa-user-shield"></i> Admin Control Center
          </span>
          <h1 style={{ fontSize: '2rem', marginBottom: 4 }}>
            Welcome, {user?.name || 'Admin'}
          </h1>
          <p style={{ color: '#e0e7ff', fontSize: '0.95rem' }}>
            Moderate catalog listings, manage order fulfillment, and monitor platform metrics.
          </p>
          <div className="dash-meta-row">
            <span className="dash-meta-pill"><i className="fas fa-check-double" style={{ color: '#a5b4fc' }}></i> Product Moderation</span>
            <span className="dash-meta-pill"><i className="fas fa-chart-pie" style={{ color: '#5eead4' }}></i> Live Revenue Analytics</span>
          </div>
        </div>
        <Link to="/admin/overview" className="hero-btn-primary">
          <i className="fas fa-chart-line"></i> View Analytics
        </Link>
      </div>

      <div className="cards-grid">
        {cards.map((c) => (
          <div className="card" key={c.to} style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="card-icon-box" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)', color: 'var(--admin)' }}>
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
