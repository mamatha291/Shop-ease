import { useEffect, useState, useCallback } from 'react';
import api from '../api/client.js';
import CategoryNav, { CATEGORIES } from '../components/CategoryNav.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { FullscreenLoader } from '../components/ProtectedRoute.jsx';

export default function HomePage() {
  const { user } = useAuth();
  const { refreshCount } = useCart();
  const { showToast } = useToast();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadProducts = useCallback(async (cat) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/products', { params: { category: cat } });
      setProducts(res.data.products || []);
    } catch (err) {
      setError(err.response?.data?.Error || 'Could not load products. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProducts(category); }, [category, loadProducts]);

  const handleAddToCart = async (product) => {
    try {
      await api.post('/api/cart/add', {
        username: user.username,
        productId: product.product_id,
        quantity: 1,
      });
      showToast(`${product.name} added to cart`);
      refreshCount();
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not add item to cart', 'error');
    }
  };

  const filtered = search.trim()
    ? products.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))
    : products;

  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="max-w-xl text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">Big Deals, Every Day.</h1>
            <p className="mt-2 text-blue-100">Shop shirts, pants, mobiles, and accessories at unbeatable prices — only on Marketto.</p>
          </div>
          <div className="w-full sm:w-80">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search in this category..."
              className="w-full rounded-lg px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
        </div>
      </section>

      <CategoryNav active={category} onSelect={setCategory} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h2 className="text-xl font-bold text-slate-800 mb-4">{category}</h2>

        {loading && <FullscreenLoader />}

        {!loading && error && (
          <div className="text-center py-16 text-slate-500">
            <p className="font-medium text-red-600">{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            No products found in this category yet.
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filtered.map((p) => (
              <ProductCard key={p.product_id} product={p} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
