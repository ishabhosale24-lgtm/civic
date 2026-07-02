import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import StaffForm from '../components/StaffForm';

const TABS = ['Overview', 'Wards', 'Resolution', 'Staff'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('Overview');
  const [summary, setSummary] = useState(null);
  const [wardStats, setWardStats] = useState([]);
  const [resolutionStats, setResolutionStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    const [s, w, r] = await Promise.all([
      api.get('/admin/stats/summary'),
      api.get('/admin/stats/wards'),
      api.get('/admin/stats/resolution-time'),
    ]);
    setSummary(s.data);
    setWardStats(w.data);
    setResolutionStats(r.data);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  return (
    <div className="max-w-5xl mx-auto mt-10 px-4 pb-16">
      <h1 className="font-display text-2xl font-semibold mb-6">Admin dashboard</h1>

      <div className="flex gap-2 mb-6 border-b border-civic-navy/10">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${
              tab === t ? 'border-civic-amber text-civic-navy' : 'border-transparent text-civic-navy/50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading && <p className="text-civic-navy/50">Loading dashboard...</p>}

      {!loading && tab === 'Overview' && summary && (
        <>
          <div className="grid grid-cols-5 gap-3 mb-6">
            {[
              ['Total', summary.total],
              ['Today', summary.todayCount],
              ['Pending', summary.pending],
              ['In progress', summary.inProgress],
              ['Resolved', summary.resolved],
            ].map(([label, value]) => (
              <div key={label} className="bg-white border border-civic-navy/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-display font-semibold">{value}</div>
                <div className="text-xs text-civic-navy/50">{label}</div>
              </div>
            ))}
          </div>
          <div className="bg-white border border-civic-navy/10 rounded-lg p-5">
            <h2 className="font-semibold text-sm mb-3">MVP admin focus</h2>
            <p className="text-sm text-civic-navy/65">
              This dashboard keeps the admin view focused on ward-wise workload and complaint
              resolution time, which are the two metrics needed for the solo-build scope.
            </p>
          </div>
        </>
      )}

      {!loading && tab === 'Wards' && (
        <div className="bg-white border border-civic-navy/10 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-civic-navy text-white text-left">
              <tr>
                <th className="px-4 py-2">Ward</th>
                <th className="px-4 py-2">Total</th>
                <th className="px-4 py-2">Pending</th>
                <th className="px-4 py-2">In progress</th>
                <th className="px-4 py-2">Resolved</th>
                <th className="px-4 py-2">Resolution rate</th>
              </tr>
            </thead>
            <tbody>
              {wardStats.map((w) => (
                <tr key={w._id} className="border-t border-civic-navy/5">
                  <td className="px-4 py-2 font-medium">{w._id || 'Unspecified'}</td>
                  <td className="px-4 py-2">{w.total}</td>
                  <td className="px-4 py-2">{w.pending}</td>
                  <td className="px-4 py-2">{w.inProgress}</td>
                  <td className="px-4 py-2">{w.resolved}</td>
                  <td className="px-4 py-2">{((w.resolved / w.total) * 100).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'Resolution' && resolutionStats && (
        <div>
          <h2 className="font-semibold text-sm mb-3">
            Avg resolution time by category (overall avg: {resolutionStats.overallAvgHours.toFixed(1)}h)
          </h2>
          <div className="bg-white border border-civic-navy/10 rounded-lg p-4">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={resolutionStats.byCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1B2A4A10" />
                <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} label={{ value: 'hours', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <Tooltip formatter={(v) => `${v.toFixed(1)}h`} />
                <Bar dataKey="avgResolutionHours" fill="#1B2A4A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {!loading && tab === 'Staff' && <StaffForm onCreated={fetchAll} />}
    </div>
  );
}
