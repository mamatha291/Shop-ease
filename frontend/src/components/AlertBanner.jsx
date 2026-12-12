import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function AlertBanner() {
  const { alert, setAlert } = useAuth();
  if (!alert) return null;

  return (
    <div className={`alert-toast ${alert.type}`} role="status">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <i className={`fas ${alert.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
        <span>{alert.message}</span>
      </div>
      <button
        type="button"
        className="alert-toast-close"
        onClick={() => setAlert(null)}
        aria-label="Dismiss alert"
      >
        <i className="fas fa-times"></i>
      </button>
    </div>
  );
}
