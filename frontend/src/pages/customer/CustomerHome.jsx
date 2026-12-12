import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function CustomerHome() {
  const { user } = useAuth();

  const cards = [
    {
      icon: 'fa-pills',
      title: 'Browse Catalog',
      desc: 'Explore 160+ curated products across healthcare, pediatric, skincare, and nutrition.',
      to: '/customer/products',
      btnText: 'Browse Products',
    },
    {
      icon: 'fa-shopping-cart',
      title: 'Shopping Cart',
      desc: 'Review selected items, adjust quantities, and proceed to secure checkout.',
      to: '/customer/cart',
      btnText: 'Open Cart',
    },
    {
      icon: 'fa-box',
      title: 'Order History',
      desc: 'Inspect all your past orders, payment receipts, and ordered items.',
      to: '/customer/order-history',
      btnText: 'View Orders',
    },
    {
      icon: 'fa-truck',
      title: 'Track Order',
      desc: 'Monitor real-time fulfillment status from placement to delivery.',
      to: '/customer/track-orders',
      btnText: 'Track Order',
    },
    {
      icon: 'fa-user-cog',
      title: 'Manage Profile',
      desc: 'Keep your delivery address, contact number, and password up to date.',
      to: '/customer/manage-profile',
      btnText: 'Edit Profile',
    },
  ];

  return (
    <div className="page-container">
      <div className="dash-banner customer">
        <div>
          <span className="hero-pill" style={{ marginBottom: 10 }}>
            <i className="fas fa-user"></i> Customer Workspace
          </span>
          <h1 style={{ fontSize: '2rem', marginBottom: 4 }}>
            Welcome back, {user?.name || 'Customer'}
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>
            Everything you need to shop, pay, and track deliveries in one place.
          </p>
          <div className="dash-meta-row">
            <span className="dash-meta-pill"><i className="fas fa-check-circle" style={{ color: '#5eead4' }}></i> 160+ Approved Items</span>
            <span className="dash-meta-pill"><i className="fas fa-shield-alt" style={{ color: '#5eead4' }}></i> Razorpay Protected</span>
          </div>
        </div>
        <Link to="/customer/products" className="hero-btn-primary">
          <i className="fas fa-shopping-bag"></i> Shop Catalog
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
