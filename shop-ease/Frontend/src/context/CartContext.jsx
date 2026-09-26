import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  const refreshCount = useCallback(async () => {
    if (!user) { setCount(0); return; }
    try {
      const res = await api.get('/api/cart/items/count', { params: { username: user.username } });
      setCount(res.data || 0);
    } catch {
      setCount(0);
    }
  }, [user]);

  useEffect(() => { refreshCount(); }, [refreshCount]);

  return (
    <CartContext.Provider value={{ count, refreshCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
