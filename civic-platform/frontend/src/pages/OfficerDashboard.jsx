import { useEffect, useState } from 'react';
import api from '../api/axios';
import { getSocket } from '../api/socket';
import StatusBadge from '../components/StatusBadge';
import StatusUpdateModal from '../components/StatusUpdateModal';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'acknowledged', label: 'Acknowledged' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
];

export default function OfficerDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null); // complaint being updated

  const fetchComplaints = async () => {
    setLoading(true);
    const params = statusFilter ? { status: statusFilter } : {};
    const { data } = await api.get('/complaints', { params });
    setComplaints(data.complaints);
    setLoading(false);
  };

  useEffect(() => { fetchComplaints(); }, [statusFilter]);

  // Live-refresh when a citizen files a new complaint or another officer updates one
  useEffect(() => {
    const socket = getSocket();
    const refresh = () => fetchComplaints();
    socket.on('complaint:new', refresh);
    socket.on('complaint:updated', refresh);
    return () => {
      socket.off('complaint:new', refresh);
      socket.off('complaint:updated', refresh);
    };
  }, [statusFilter]);

  const counts = complaints.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4">
      <h1 className="font-display text-2xl font-semibold mb-1">Officer dashboard</h1>
      <p className="text-civic-navy/60 text-sm mb-6">Complaints in your department</p>

      <div className="grid grid-cols-4 gap-3 mb-6">
        {['pending', 'acknowledged', 'in_progress', 'resolved'].map((s) => (
          <div key={s} className="bg-white border border-civic-navy/10 rounded-lg p-3 text-center">
            <div className="text-2xl font-display font-semibold">{counts[s] || 0}</div>
            <div className="text-xs text-civic-navy/50 capitalize">{s.replace('_', ' ')}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
              statusFilter === f.value
                ? 'bg-civic-navy text-white border-civic-navy'
                : 'border-civic-navy/20 text-civic-navy/60'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-civic-navy/50">Loading...</p>}
      {!loading && complaints.length === 0 && (
        <p className="text-civic-navy/50">No complaints in this filter.</p>
      )}

      <div className="space-y-3">
        {complaints.map((c) => (
          <div key={c._id} className="bg-white border border-civic-navy/10 rounded-lg p-4 flex justify-between items-center gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs uppercase tracking-wide text-civic-slate font-semibold">
                  {c.category.replace('_', ' ')}
                </span>
                {c.aiUrgency === 'high' && (
                  <span className="text-xs bg-civic-rust/15 text-civic-rust px-2 py-0.5 rounded-full font-semibold">
                    High urgency
                  </span>
                )}
              </div>
              <h3 className="font-display font-semibold truncate">{c.title}</h3>
              <p className="text-xs text-civic-navy/50 mt-1">
                {c.ward} · Reported by {c.reportedBy?.name} · {new Date(c.createdAt).toLocaleDateString()}
                {c.assignedTo?.name && <> · Assigned to {c.assignedTo.name}</>}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <StatusBadge status={c.status} />
              <button
                onClick={() => setActive(c)}
                className="text-sm border border-civic-navy/20 px-3 py-1.5 rounded-md hover:border-civic-amber transition"
              >
                Update
              </button>
            </div>
          </div>
        ))}
      </div>

      {active && (
        <StatusUpdateModal
          complaint={active}
          onClose={() => setActive(null)}
          onUpdated={() => { setActive(null); fetchComplaints(); }}
        />
      )}
    </div>
  );
}
