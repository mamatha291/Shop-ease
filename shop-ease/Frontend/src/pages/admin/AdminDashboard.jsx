import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { FullscreenLoader } from '../../components/ProtectedRoute.jsx';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${accent || 'text-slate-800'}`}>{value}</p>
    </div>
  );
}

function money(v) {
  const n = Number(v ?? 0);
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [overall, setOverall] = useState(null);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [date, setDate] = useState(today.toISOString().slice(0, 10));

  const [monthly, setMonthly] = useState(null);
  const [yearly, setYearly] = useState(null);
  const [daily, setDaily] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/admin/business/overall');
        setOverall(res.data);
      } catch {
        showToast('Could not load overall business report.', 'error');
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMonthly = async () => {
    setBusy(true);
    try {
      const res = await api.get('/admin/business/monthly', { params: { month, year } });
      setMonthly(res.data);
    } catch (err) {
      showToast(typeof err.response?.data === 'string' ? err.response.data : 'Failed to fetch monthly report.', 'error');
      setMonthly(null);
    } finally {
      setBusy(false);
    }
  };

  const fetchYearly = async () => {
    setBusy(true);
    try {
      const res = await api.get('/admin/business/yearly', { params: { year } });
      setYearly(res.data);
    } catch (err) {
      showToast(typeof err.response?.data === 'string' ? err.response.data : 'Failed to fetch yearly report.', 'error');
      setYearly(null);
    } finally {
      setBusy(false);
    }
  };

  const fetchDaily = async () => {
    setBusy(true);
    try {
      const res = await api.get('/admin/business/daily', { params: { date } });
      setDaily(res.data);
    } catch (err) {
      showToast(typeof err.response?.data === 'string' ? err.response.data : 'Failed to fetch daily report.', 'error');
      setDaily(null);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <FullscreenLoader />;

  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Total Revenue" value={money(overall?.totalRevenue ?? overall?.overallRevenue ?? overall?.total_revenue)} accent="text-emerald-600" />
        <StatCard label="Total Orders" value={overall?.totalOrders ?? overall?.total_orders ?? '—'} />
        <StatCard label="Report" value="All-time" accent="text-blue-600" />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Monthly Report</h3>
          <div className="flex gap-2 mb-3">
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="flex-1 border border-slate-300 rounded-lg text-sm px-2 py-2">
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-24 border border-slate-300 rounded-lg text-sm px-2 py-2" />
          </div>
          <button onClick={fetchMonthly} disabled={busy} className="w-full bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold py-2 rounded-lg transition-colors">
            Get Report
          </button>
          {monthly && (
            <pre className="mt-3 text-xs bg-slate-50 rounded-lg p-3 overflow-auto max-h-40">{JSON.stringify(monthly, null, 2)}</pre>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Yearly Report</h3>
          <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-full border border-slate-300 rounded-lg text-sm px-2 py-2 mb-3" />
          <button onClick={fetchYearly} disabled={busy} className="w-full bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold py-2 rounded-lg transition-colors">
            Get Report
          </button>
          {yearly && (
            <pre className="mt-3 text-xs bg-slate-50 rounded-lg p-3 overflow-auto max-h-40">{JSON.stringify(yearly, null, 2)}</pre>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Daily Report</h3>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border border-slate-300 rounded-lg text-sm px-2 py-2 mb-3" />
          <button onClick={fetchDaily} disabled={busy} className="w-full bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold py-2 rounded-lg transition-colors">
            Get Report
          </button>
          {daily && (
            <pre className="mt-3 text-xs bg-slate-50 rounded-lg p-3 overflow-auto max-h-40">{JSON.stringify(daily, null, 2)}</pre>
          )}
        </div>
      </div>
    </div>
  );
}
