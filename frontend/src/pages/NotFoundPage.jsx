import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="page-container" style={{ textAlign: 'center', padding: '5rem 5%' }}>
      <h1 style={{ fontSize: '5rem', color: 'var(--primary)', marginBottom: 10 }}>404</h1>
      <h2 style={{ marginBottom: 12 }}>Page Not Found</h2>
      <p style={{ color: 'var(--gray)', marginBottom: 24 }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="btn btn-primary">
        <i className="fas fa-home"></i> Back to Home
      </Link>
    </div>
  );
}
