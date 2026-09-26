import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { FullscreenLoader } from '../components/ProtectedRoute.jsx';
import { useToast } from '../components/Toast.jsx';

export default function ProfilePage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/api/users/profile');
        setProfile(res.data);
      } catch {
        showToast('Could not load profile.', 'error');
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <FullscreenLoader />;
  if (!profile) return null;

  const rows = [
    ['Username', profile.username],
    ['Email', profile.email],
    ['Role', profile.role],
    ['Member since', profile.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'],
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Profile</h1>
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-16 w-16 rounded-full bg-blue-600 text-white text-2xl font-bold flex items-center justify-center">
            {profile.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-bold text-slate-800">{profile.username}</p>
            <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{profile.role}</span>
          </div>
        </div>
        <dl className="divide-y divide-slate-100">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between py-3 text-sm">
              <dt className="text-slate-500">{label}</dt>
              <dd className="text-slate-800 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
