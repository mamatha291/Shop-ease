import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function AdminOverview() {
  const { showAlert } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalMerchants: 0,
    totalCustomers: 0,
    totalProducts: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAdminOverview()
      .then((res) => setStats(res.data || {}))
      .catch((err) => showAlert('error', err.message))
      .finally(() => setLoading(false));
  }, [showAlert]);

  const cards = [
    { icon: 'fa-shopping-cart', title: 'Total Orders', value: stats.totalOrders ?? 0 },
    { icon: 'fa-store', title: 'Total Merchants', value: stats.totalMerchants ?? 0 },
    { icon: 'fa-users', title: 'Total Customers', value: stats.totalCustomers ?? 0 },
    { icon: 'fa-box-open', title: 'Total Products', value: stats.totalProducts ?? 0 },
    {
      icon: 'fa-rupee-sign',
      title: 'Delivered Revenue',
      value: `₹${Number(stats.totalRevenue ?? 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Overview</h1>
          <p className="page-subtitle">Real-time metrics across orders, users, and catalog</p>
        </div>
        <Link to="/admin/home" className="btn btn-secondary">
          <i className="fas fa-arrow-left"></i> Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <i className="fas fa-spinner fa-spin fa-2x" style={{ color: 'var(--primary)' }}></i>
        </div>
      ) : (
        <div className="cards-grid">
          {cards.map((c) => (
            <div className="card" key={c.title}>
              <div className="card-icon-box" style={{ background: 'var(--admin-soft)', color: 'var(--admin)' }}>
                <i className={`fas ${c.icon}`}></i>
              </div>
              <div style={{ color: 'var(--slate-500)', fontSize: '0.88rem', fontWeight: 600 }}>
                {c.title}
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--slate-900)', marginTop: 4 }}>
                {c.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
