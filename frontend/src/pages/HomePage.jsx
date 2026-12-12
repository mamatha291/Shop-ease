import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { handleImgError } from '../utils/imageFallback';

const CATEGORY_META = {
  'Baby & Pediatric': {
    icon: 'fa-baby',
    desc: 'Gentle infant nutrition, diapers, and pediatric essentials.',
    bg: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
    color: '#e11d48',
  },
  'Medicine': {
    icon: 'fa-pills',
    desc: 'Verified prescription & OTC healthcare staples.',
    bg: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
    color: '#0f766e',
  },
  'Nutrition & Supplements': {
    icon: 'fa-capsules',
    desc: 'Daily vitamins, protein powders, and immunity boosters.',
    bg: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    color: '#15803d',
  },
  'Skincare': {
    icon: 'fa-spa',
    desc: 'Dermatology serums, cleansers, and barrier care.',
    bg: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
    color: '#6d28d9',
  },
  'Medical Devices': {
    icon: 'fa-stethoscope',
    desc: 'Clinical thermometers, BP monitors, and oximeters.',
    bg: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    color: '#1d4ed8',
  },
};

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [categories, setCategories] = useState([]);
  const [heroQuery, setHeroQuery] = useState('');
  const [activeCat, setActiveCat] = useState('');

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
    api.getCustomerProducts({ sort: 'newest' })
      .then((res) => setCatalog(res.data || []))
      .catch(() => {});
  }, []);

  const primaryCta = user ? `/${user.role.toLowerCase()}/home` : '/login';
  const spotlight = catalog[0] || null;

  const displayedProducts = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    return catalog
      .filter((p) => {
        if (activeCat && p.category !== activeCat) return false;
        if (!q) return true;
        return (
          (p.name || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [catalog, activeCat, heroQuery]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (user?.role === 'CUSTOMER') {
      navigate(`/customer/products${heroQuery.trim() ? `?search=${encodeURIComponent(heroQuery.trim())}` : ''}`);
      return;
    }
    const el = document.getElementById('featured-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {!user && (
        <div className="top-strip">
          <span>Trusted Healthcare Marketplace</span> · 160+ Admin-Verified Products · Live Order Tracking · Protected Razorpay Payments
        </div>
      )}

      {/* Hero */}
      <section className="hero-section">
        <div className="hero-inner">
          <div>
            <div className="hero-pill">
              <i className="fas fa-shield-heart"></i> Verified Healthcare &amp; Wellness Marketplace
            </div>
            <h1>Modern Care &amp; Everyday Essentials, Delivered Fast.</h1>
            <p>
              Explore 160+ curated pediatric, nutrition, dermatology, and medical essentials with
              verified quality, live inventory, and seamless Razorpay checkout.
            </p>

            <form className="hero-search-form" onSubmit={handleHeroSearch}>
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search medicines, skincare, baby care, devices..."
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '9px 18px', borderRadius: 10 }}>
                Explore
              </button>
            </form>

            <div className="hero-cta-group">
              <Link to={user?.role === 'CUSTOMER' ? '/customer/products' : primaryCta} className="hero-btn-primary">
                {user ? 'Open Workspace' : 'Sign In to Shop'} <i className="fas fa-arrow-right"></i>
              </Link>
              {!user && (
                <Link to="/customer/register" className="hero-btn-secondary">
                  <i className="fas fa-user-plus"></i> Create Account
                </Link>
              )}
            </div>
          </div>

          <div className="hero-stats-panel">
            <div className="hero-stat-box">
              <div className="hero-stat-num">{catalog.length || 160}+</div>
              <div className="hero-stat-label">Verified Products</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-num">{categories.length || 5}</div>
              <div className="hero-stat-label">Care Departments</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-num">Live</div>
              <div className="hero-stat-label">Order Tracking</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-num">100%</div>
              <div className="hero-stat-label">Secure Checkout</div>
            </div>

            {spotlight && (
              <div className="hero-spotlight-card">
                <img
                  src={spotlight.imageUrl}
                  alt={spotlight.name}
                  className="hero-spotlight-img"
                  onError={handleImgError}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#5eead4', fontWeight: 700 }}>
                    Featured Spotlight · {spotlight.category}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {spotlight.name}
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>
                    ₹{Number(spotlight.price).toLocaleString('en-IN')} · {spotlight.stock > 0 ? 'In Stock' : 'Out of Stock'}
                  </div>
                </div>
                <Link
                  to={user?.role === 'CUSTOMER' ? '/customer/products' : '/login'}
                  className="btn btn-primary"
                  style={{ padding: '7px 14px', fontSize: '0.82rem', flexShrink: 0 }}
                >
                  View
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-block">
        <div className="section-header">
          <span className="section-tag">Collections</span>
          <h2 className="section-title">Shop by Department</h2>
          <p className="section-subtitle">
            Explore thoughtfully organized healthcare and wellness collections
          </p>
        </div>
        <div className="cards-grid">
          {(categories.length ? categories : Object.keys(CATEGORY_META)).map((cat) => {
            const meta = CATEGORY_META[cat] || {
              icon: 'fa-box-open',
              desc: 'Quality curated products from verified merchants.',
              bg: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
              color: '#0f766e',
            };
            const deptCount = catalog.filter((p) => p.category === cat).length;
            return (
              <div className="card" key={cat} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="card-icon-box" style={{ background: meta.bg, color: meta.color }}>
                    <i className={`fas ${meta.icon}`}></i>
                  </div>
                  {deptCount > 0 && (
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--slate-500)', background: 'var(--slate-100)', padding: '4px 10px', borderRadius: 999 }}>
                      {deptCount} items
                    </span>
                  )}
                </div>
                <h3 style={{ marginBottom: 6, fontSize: '1.1rem' }}>{cat}</h3>
                <p style={{ color: 'var(--slate-500)', fontSize: '0.88rem', marginBottom: 16, flex: 1 }}>
                  {meta.desc}
                </p>
                <Link
                  to={user?.role === 'CUSTOMER' ? `/customer/products?category=${encodeURIComponent(cat)}` : '/login'}
                  onClick={(e) => {
                    if (user?.role !== 'CUSTOMER') {
                      e.preventDefault();
                      setActiveCat(cat);
                      const el = document.getElementById('featured-catalog');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  style={{ color: 'var(--primary-dark)', fontWeight: 600, fontSize: '0.88rem', textDecoration: 'none' }}
                >
                  Browse {cat} <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      {catalog.length > 0 && (
        <section id="featured-catalog" style={{ background: '#ffffff', borderTop: '1px solid var(--slate-200)', borderBottom: '1px solid var(--slate-200)' }}>
          <div className="section-block">
            <div className="section-header" style={{ marginBottom: '1.75rem' }}>
              <span className="section-tag">Live Catalog Preview</span>
              <h2 className="section-title">Popular Right Now</h2>
              <p className="section-subtitle">
                Filter live approved arrivals or sign in to add directly to your cart
              </p>
            </div>

            <div className="category-chips" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
              <button
                type="button"
                className={`cat-chip ${activeCat === '' ? 'active' : ''}`}
                onClick={() => setActiveCat('')}
              >
                All Departments
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`cat-chip ${activeCat === cat ? 'active' : ''}`}
                  onClick={() => setActiveCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {displayedProducts.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
                <h4>No products match your search</h4>
                <p style={{ color: 'var(--slate-500)', margin: '6px 0 14px' }}>
                  Try clearing your keyword or choosing another department.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setHeroQuery('');
                    setActiveCat('');
                  }}
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <div className="products-grid">
                {displayedProducts.map((p) => (
                  <div className="product-card" key={p.id}>
                    <div className="product-img-frame">
                      <img src={p.imageUrl} alt={p.name} onError={handleImgError} />
                      <span className={`stock-pill-overlay ${p.stock > 0 ? 'in' : 'out'}`}>
                        {p.stock > 0 ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    <div className="product-card-body">
                      <span className="product-cat-pill" style={{ alignSelf: 'flex-start' }}>
                        {p.category}
                      </span>
                      <h3 className="product-card-title">{p.name}</h3>
                      <p className="product-card-desc">{p.description}</p>
                      <div className="product-meta">
                        <span className="product-price">₹{Number(p.price).toLocaleString('en-IN')}</span>
                        <Link
                          to={user?.role === 'CUSTOMER' ? '/customer/products' : '/login'}
                          className="btn btn-primary"
                          style={{ padding: '7px 14px', fontSize: '0.84rem' }}
                        >
                          {user?.role === 'CUSTOMER' ? 'Open Catalog' : 'Buy Now'}
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Role Portal Callout */}
      {!user && (
        <section className="section-block" style={{ paddingBottom: '1.5rem' }}>
          <div className="portal-banner">
            <div className="portal-item">
              <div>
                <span className="role-badge customer" style={{ marginBottom: 14 }}>
                  <i className="fas fa-user"></i> Customer
                </span>
                <h3 style={{ marginBottom: 8 }}>Shop &amp; Track Orders</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginBottom: 18 }}>
                  Browse verified healthcare essentials, manage your cart, pay with Razorpay, and follow live shipment steps.
                </p>
              </div>
              <Link to="/customer/register" className="hero-btn-primary" style={{ justifyContent: 'center' }}>
                Register as Customer <i className="fas fa-arrow-right"></i>
              </Link>
            </div>

            <div className="portal-item">
              <div>
                <span className="role-badge merchant" style={{ marginBottom: 14 }}>
                  <i className="fas fa-store"></i> Merchant
                </span>
                <h3 style={{ marginBottom: 8 }}>Manage Inventory &amp; Listings</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginBottom: 18 }}>
                  Add new catalog items with image uploads, update stock levels and pricing, and track approval status.
                </p>
              </div>
              <Link to="/merchant/register" className="hero-btn-secondary" style={{ justifyContent: 'center' }}>
                Register as Merchant <i className="fas fa-arrow-right"></i>
              </Link>
            </div>

            <div className="portal-item">
              <div>
                <span className="role-badge admin" style={{ marginBottom: 14 }}>
                  <i className="fas fa-user-shield"></i> Admin
                </span>
                <h3 style={{ marginBottom: 8 }}>Approve &amp; Monitor Operations</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginBottom: 18 }}>
                  Review merchant submissions, update fulfillment milestones, and inspect platform-wide revenue analytics.
                </p>
              </div>
              <Link to="/login" className="hero-btn-secondary" style={{ justifyContent: 'center' }}>
                Sign In to Portal <i className="fas fa-arrow-right"></i>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Trust Features */}
      <section className="section-block">
        <div className="section-header">
          <span className="section-tag">Why ShopEase</span>
          <h2 className="section-title">Built for Reliability &amp; Speed</h2>
          <p className="section-subtitle">
            Every order is backed by merchant verification and end-to-end status updates
          </p>
        </div>
        <div className="cards-grid">
          <div className="card">
            <div className="card-icon-box">
              <i className="fas fa-shipping-fast"></i>
            </div>
            <h3 style={{ marginBottom: 6 }}>Fast Delivery</h3>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
              Rapid doorstep fulfillment with live order tracking from placement to delivery.
            </p>
          </div>
          <div className="card">
            <div className="card-icon-box" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', color: '#1d4ed8' }}>
              <i className="fas fa-shield-alt"></i>
            </div>
            <h3 style={{ marginBottom: 6 }}>Verified Quality</h3>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
              Every merchant product goes through admin review before reaching the catalog.
            </p>
          </div>
          <div className="card">
            <div className="card-icon-box" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)', color: '#4338ca' }}>
              <i className="fas fa-lock"></i>
            </div>
            <h3 style={{ marginBottom: 6 }}>Secure Payments</h3>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
              Protected checkout powered by Razorpay with instant order confirmation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
