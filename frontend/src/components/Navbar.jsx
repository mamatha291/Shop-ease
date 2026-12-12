import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logoutUser, showAlert } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileNavOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  const handleLogout = () => {
    logoutUser();
    showAlert('success', 'Logged out successfully');
    navigate('/');
  };

  const homePath = user ? `/${user.role.toLowerCase()}/home` : '/';
  const isActive = (path) => (location.pathname === path ? 'nav-link-btn active' : 'nav-link-btn');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-top-row">
          <div className="logo">
            <Link to={homePath}>
              <div className="logo-mark">
                <i className="fas fa-bag-shopping"></i>
              </div>
              <span className="brand-title">ShopEase</span>
            </Link>
            {user && (
              <span className={`role-badge ${user.role.toLowerCase()}`}>
                <i
                  className={`fas ${
                    user.role === 'ADMIN'
                      ? 'fa-user-shield'
                      : user.role === 'MERCHANT'
                      ? 'fa-store'
                      : 'fa-user'
                  }`}
                ></i>
                {user.role}
              </span>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNavOpen}
          >
            <i className={`fas ${mobileNavOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>

        <nav className={`nav-actions ${mobileNavOpen ? 'mobile-open' : ''}`}>
          {!user && (
            <>
              <Link to="/" className={isActive('/')}>
                Home
              </Link>
              <Link to="/login" className="nav-btn login-btn">
                <i className="fas fa-sign-in-alt"></i> Login
              </Link>
              <div
                className={`dropdown ${menuOpen ? 'open' : ''}`}
                onMouseLeave={() => setMenuOpen(false)}
              >
                <button
                  type="button"
                  className="nav-btn register-btn"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  Get Started <i className="fas fa-chevron-down" style={{ fontSize: '0.75rem' }}></i>
                </button>
                <div className="dropdown-content" onClick={() => setMenuOpen(false)}>
                  <Link to="/customer/register" className="dropdown-option">
                    <i className="fas fa-user" style={{ color: 'var(--primary)' }}></i> Customer Register
                  </Link>
                  <Link to="/merchant/register" className="dropdown-option">
                    <i className="fas fa-store" style={{ color: 'var(--merchant)' }}></i> Merchant Register
                  </Link>
                  <Link to="/admin/register" className="dropdown-option">
                    <i className="fas fa-user-shield" style={{ color: 'var(--admin)' }}></i> Admin Register
                  </Link>
                </div>
              </div>
            </>
          )}

          {user?.role === 'CUSTOMER' && (
            <>
              <Link to="/customer/home" className={isActive('/customer/home')}>
                <i className="fas fa-th-large"></i> Dashboard
              </Link>
              <Link to="/customer/products" className={isActive('/customer/products')}>
                <i className="fas fa-pills"></i> Catalog
              </Link>
              <Link to="/customer/cart" className={isActive('/customer/cart')}>
                <i className="fas fa-shopping-cart"></i> Cart
              </Link>
              <Link to="/customer/order-history" className={isActive('/customer/order-history')}>
                <i className="fas fa-box"></i> Orders
              </Link>
              <Link to="/customer/track-orders" className={isActive('/customer/track-orders')}>
                <i className="fas fa-truck"></i> Track
              </Link>
              <Link to="/customer/manage-profile" className={isActive('/customer/manage-profile')}>
                <i className="fas fa-user-cog"></i> Profile
              </Link>
              <button type="button" onClick={handleLogout} className="nav-btn logout-btn">
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </>
          )}

          {user?.role === 'MERCHANT' && (
            <>
              <Link to="/merchant/home" className={isActive('/merchant/home')}>
                <i className="fas fa-th-large"></i> Dashboard
              </Link>
              <Link to="/merchant/add-product" className={isActive('/merchant/add-product')}>
                <i className="fas fa-plus-circle"></i> Add Product
              </Link>
              <Link to="/merchant/manage-products" className={isActive('/merchant/manage-products')}>
                <i className="fas fa-boxes"></i> Products
              </Link>
              <Link to="/merchant/profile" className={isActive('/merchant/profile')}>
                <i className="fas fa-user"></i> Profile
              </Link>
              <button type="button" onClick={handleLogout} className="nav-btn logout-btn">
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </>
          )}

          {user?.role === 'ADMIN' && (
            <>
              <Link to="/admin/home" className={isActive('/admin/home')}>
                <i className="fas fa-tachometer-alt"></i> Dashboard
              </Link>
              <Link to="/admin/products" className={isActive('/admin/products')}>
                <i className="fas fa-check-circle"></i> Approvals
              </Link>
              <Link to="/admin/manage-orders" className={isActive('/admin/manage-orders')}>
                <i className="fas fa-shopping-cart"></i> Orders
              </Link>
              <Link to="/admin/overview" className={isActive('/admin/overview')}>
                <i className="fas fa-chart-line"></i> Analytics
              </Link>
              <button type="button" onClick={handleLogout} className="nav-btn logout-btn">
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
