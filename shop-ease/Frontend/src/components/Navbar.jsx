import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg">M</div>
          <span className="text-xl font-extrabold text-slate-800 tracking-tight">
            Market<span className="text-blue-600">to</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-blue-600 transition-colors">Shop</Link>
          {user && <Link to="/orders" className="hover:text-blue-600 transition-colors">My Orders</Link>}
          {user?.role === 'ADMIN' && <Link to="/admin" className="hover:text-blue-600 transition-colors">Admin Panel</Link>}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to="/cart" className="relative p-2 rounded-full hover:bg-slate-100 transition-colors" aria-label="Cart">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-700" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.436M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 1.972-4.684 2.53-7.138.075-.332-.17-.662-.51-.662H5.106M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {count}
                  </span>
                )}
              </Link>
              <Link to="/profile" className="hidden sm:flex h-9 w-9 rounded-full bg-slate-200 items-center justify-center text-sm font-semibold text-slate-700 hover:bg-slate-300 transition-colors">
                {user.username?.[0]?.toUpperCase()}
              </Link>
              <button
                onClick={handleLogout}
                className="hidden sm:inline-flex text-sm font-semibold text-slate-600 hover:text-red-600 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-blue-600">Login</Link>
              <Link to="/register" className="text-sm font-semibold bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                Sign up
              </Link>
            </>
          )}
          <button className="md:hidden p-2" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 px-4 py-3 flex flex-col gap-3 text-sm font-medium text-slate-700 bg-white">
          <Link to="/" onClick={() => setMenuOpen(false)}>Shop</Link>
          {user && <Link to="/orders" onClick={() => setMenuOpen(false)}>My Orders</Link>}
          {user && <Link to="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>}
          {user?.role === 'ADMIN' && <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin Panel</Link>}
          {user && <button className="text-left text-red-600" onClick={handleLogout}>Logout</button>}
        </div>
      )}
    </header>
  );
}
