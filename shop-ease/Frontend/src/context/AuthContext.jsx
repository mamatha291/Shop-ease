import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);

// The backend authenticates via an httpOnly cookie, so the frontend cannot
// read the token itself. We keep a lightweight "session" (username + role)
// in localStorage purely for UI purposes (showing name, gating admin routes),
// and let every API call rely on the browser sending the cookie automatically.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('marketto_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Validate the stored session against the backend on first load.
    // If the cookie has expired, /api/users/profile will 401 and we clear it.
    async function verify() {
      if (!user) { setLoading(false); return; }
      try {
        await api.get('/api/users/profile');
      } catch {
        setUser(null);
        localStorage.removeItem('marketto_user');
      } finally {
        setLoading(false);
      }
    }
    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/api/auth/login', { username, password });
    const sessionUser = { username: res.data.username, role: res.data.role };
    setUser(sessionUser);
    localStorage.setItem('marketto_user', JSON.stringify(sessionUser));
    return sessionUser;
  };

  const sendRegisterOtp = async (email) => {
    const res = await api.post('/api/auth/register/send-otp', { email });
    return res.data;
  };

  const verifyRegisterOtp = async (email, otp) => {
    const res = await api.post('/api/auth/register/verify-otp', { email, otp });
    return res.data;
  };

  const sendForgotPasswordOtp = async (email) => {
    const res = await api.post('/api/auth/forgot-password', { email });
    return res.data;
  };

  const verifyResetOtp = async (email, otp) => {
    const res = await api.post('/api/auth/reset-password/verify-otp', { email, otp });
    return res.data;
  };

  const resetPassword = async (email, otp, newPassword) => {
    const res = await api.post('/api/auth/reset-password', { email, otp, newPassword });
    return res.data;
  };

  const register = async (payload) => {
    const res = await api.post('/api/users/register', payload);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // ignore network errors on logout - clear local session regardless
    }
    setUser(null);
    localStorage.removeItem('marketto_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, sendRegisterOtp, verifyRegisterOtp, sendForgotPasswordOtp, verifyResetOtp, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
