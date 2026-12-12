import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

const AuthContext = createContext(null);
const USER_KEY = 'shopease_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [alert, setAlert] = useState(null);
  const timerRef = useRef(null);

  const showAlert = useCallback((type, message) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setAlert({ type, message, id: Date.now() });
    timerRef.current = setTimeout(() => {
      setAlert(null);
      timerRef.current = null;
    }, 3200);
  }, []);

  const loginUser = useCallback((userData) => {
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logoutUser = useCallback(() => {
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser, alert, showAlert, setAlert }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
