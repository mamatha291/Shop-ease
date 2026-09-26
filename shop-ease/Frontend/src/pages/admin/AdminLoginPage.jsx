import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/Toast.jsx';

// A separate sign-in screen for Admin accounts. Kept apart from the customer
// LoginPage on purpose: the public registration form can never create an
// Admin account (see backend UserService), so this page exists purely for
// staff who already have an Admin account promoted directly in the database.
export default function AdminLoginPage() {
  const { login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.username.trim() || !form.password) {
      setError('Please enter both username and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.username.trim(), form.password);
      if (user.role !== 'ADMIN') {
        await logout();
        setError('This account is not an Admin account. Please use the customer sign-in.');
        setLoading(false);
        return;
      }
      showToast(`Welcome back, ${user.username}!`);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-slate-900">
      <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-xl border border-slate-700 p-8">
        <div className="text-center mb-6">
          <div className="h-12 w-12 rounded-xl bg-orange-500 text-white font-bold text-2xl flex items-center justify-center mx-auto mb-3">M</div>
          <h1 className="text-2xl font-bold text-white">Admin Sign In</h1>
          <p className="text-sm text-slate-400 mt-1">Restricted area — administrators only.</p>
        </div>

        {error && (
          <div className="mb-4 text-sm bg-red-900/40 text-red-300 border border-red-800 rounded-lg px-3 py-2">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Admin Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="admin"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign in as Admin'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          Not an admin? <Link to="/login" className="text-orange-400 font-semibold hover:underline">Customer sign-in</Link>
        </p>
      </div>
    </div>
  );
}
