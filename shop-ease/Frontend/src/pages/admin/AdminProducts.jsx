import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';

const EMPTY_FORM = { name: '', description: '', price: '', stock: '', categoryId: '', imageUrl: '' };

export default function AdminProducts() {
  const { showToast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api.get('/admin/categories').then((res) => {
      const cats = res.data || [];
      setCategories(cats);
      if (cats.length > 0) {
        const firstId = String(cats[0].category_id ?? cats[0].categoryId);
        setForm((f) => ({ ...f, categoryId: firstId }));
      }
    }).catch(() => showToast('Could not load categories.', 'error'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock || !form.categoryId) {
      showToast('Please fill in name, price, stock, and category.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post('/admin/products/add', {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock),
        categoryId: Number(form.categoryId),
        imageUrl: form.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(form.name)}/500/500`,
      });
      showToast('Product added successfully!');
      setForm((f) => ({ ...EMPTY_FORM, categoryId: f.categoryId }));
    } catch (err) {
      showToast(err.response?.data || 'Could not add product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete('/admin/products/delete', { data: { productId: Number(deleteId) } });
      showToast('Product deleted successfully!');
      setDeleteId('');
    } catch (err) {
      showToast(err.response?.data || 'Could not delete product.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Add New Product</h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Product Name</label>
            <input name="name" value={form.name} onChange={handleChange} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={2} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Price (₹)</label>
              <input type="number" step="0.01" name="price" value={form.price} onChange={handleChange} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Stock</label>
              <input type="number" name="stock" value={form.stock} onChange={handleChange} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
            <select name="categoryId" value={form.categoryId} onChange={handleChange} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2">
              {categories.length === 0 && <option value="">No categories yet — add one first</option>}
              {categories.map((c) => {
                const id = c.category_id ?? c.categoryId;
                const catName = c.category_name ?? c.categoryName;
                return <option key={id} value={id}>{catName} (id: {id})</option>;
              })}
            </select>
            <p className="text-xs text-slate-400 mt-1">
              Don't see the category you need? <Link to="/admin/categories" className="text-blue-600 hover:underline">Add a new category</Link>.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Image URL (optional)</label>
            <input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="Leave blank for a random placeholder image" className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
          </div>
          <button type="submit" disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-lg transition-colors">
            {saving ? 'Adding...' : 'Add Product'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 h-fit">
        <h2 className="font-semibold text-slate-800 mb-4">Delete Product</h2>
        <form onSubmit={handleDelete} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Product ID</label>
            <input type="number" value={deleteId} onChange={(e) => setDeleteId(e.target.value)} placeholder="e.g. 7" className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
          </div>
          <button type="submit" disabled={deleting} className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-semibold py-2.5 rounded-lg transition-colors">
            {deleting ? 'Deleting...' : 'Delete Product'}
          </button>
        </form>
        <p className="text-xs text-slate-400 mt-3">Tip: browse the Shop page and check a product's URL/console to find its ID, or query your database directly.</p>
      </div>
    </div>
  );
}
