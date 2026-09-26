import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';

export default function AdminCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/categories');
      setCategories(res.data || []);
    } catch {
      showToast('Could not load categories.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCategories(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.post('/admin/categories/add', { categoryName: name.trim() });
      showToast('Category added successfully!');
      setName('');
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not add category.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (categoryId) => {
    setDeletingId(categoryId);
    try {
      await api.delete('/admin/categories/delete', { data: { categoryId } });
      showToast('Category deleted successfully!');
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not delete category.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 h-fit">
        <h2 className="font-semibold text-slate-800 mb-4">Add New Category</h2>
        <form onSubmit={handleAdd} className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Footwear"
            className="flex-1 border border-slate-300 rounded-lg text-sm px-3 py-2"
          />
          <button type="submit" disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold px-4 py-2 rounded-lg transition-colors shrink-0">
            {saving ? 'Adding...' : 'Add Category'}
          </button>
        </form>
        <p className="text-xs text-slate-400 mt-3">New categories immediately appear in the storefront's category bar and become selectable when adding products.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Existing Categories</h2>
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && categories.length === 0 && <p className="text-sm text-slate-500">No categories yet.</p>}
        {!loading && categories.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {categories.map((c) => (
              <li key={c.category_id ?? c.categoryId} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="text-sm font-medium text-slate-800">{c.category_name ?? c.categoryName}</span>
                  <span className="text-xs text-slate-400 ml-2">id: {c.category_id ?? c.categoryId}</span>
                </div>
                <button
                  onClick={() => handleDelete(c.category_id ?? c.categoryId)}
                  disabled={deletingId === (c.category_id ?? c.categoryId)}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:text-red-300"
                >
                  {deletingId === (c.category_id ?? c.categoryId) ? 'Deleting...' : 'Delete'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
