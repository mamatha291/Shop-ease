import { useState } from 'react';
import api from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';

export default function AdminUsers() {
  const { showToast } = useToast();
  const [lookupId, setLookupId] = useState('');
  const [found, setFound] = useState(null);
  const [searching, setSearching] = useState(false);

  const [form, setForm] = useState({ userId: '', username: '', email: '', role: 'CUSTOMER' });
  const [saving, setSaving] = useState(false);

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupId) return;
    setSearching(true);
    try {
      const res = await api.get('/admin/user/getbyid', { params: { userId: lookupId } });
      setFound(res.data);
      setForm({ userId: String(res.data.userId), username: res.data.username, email: res.data.email, role: res.data.role });
      showToast('User found.');
    } catch (err) {
      setFound(null);
      showToast(err.response?.data?.error || 'User not found.', 'error');
    } finally {
      setSearching(false);
    }
  };

  const handleModify = async (e) => {
    e.preventDefault();
    if (!form.userId || !form.username || !form.email) {
      showToast('User ID, username, and email are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/admin/user/modify', {
        userId: Number(form.userId),
        username: form.username,
        email: form.email,
        role: form.role,
      });
      showToast('User updated successfully!');
      setFound(res.data);
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update user.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Find User</h2>
        <form onSubmit={handleLookup} className="flex gap-2 mb-4">
          <input type="number" value={lookupId} onChange={(e) => setLookupId(e.target.value)} placeholder="User ID" className="flex-1 border border-slate-300 rounded-lg text-sm px-3 py-2" />
          <button type="submit" disabled={searching} className="bg-slate-800 hover:bg-slate-900 disabled:bg-slate-400 text-white text-sm font-semibold px-4 rounded-lg transition-colors">
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>

        {found && (
          <div className="bg-slate-50 rounded-lg p-4 text-sm space-y-1">
            <p><span className="text-slate-500">User ID:</span> <span className="font-medium">{found.userId}</span></p>
            <p><span className="text-slate-500">Username:</span> <span className="font-medium">{found.username}</span></p>
            <p><span className="text-slate-500">Email:</span> <span className="font-medium">{found.email}</span></p>
            <p><span className="text-slate-500">Role:</span> <span className="font-medium">{found.role}</span></p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Modify User</h2>
        <form onSubmit={handleModify} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">User ID</label>
            <input type="number" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Username</label>
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full border border-slate-300 rounded-lg text-sm px-3 py-2">
              <option value="CUSTOMER">CUSTOMER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <button type="submit" disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-lg transition-colors">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
