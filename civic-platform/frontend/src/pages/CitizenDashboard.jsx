import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ComplaintCard from '../components/ComplaintCard';

export default function CitizenDashboard() {
  const [tab, setTab] = useState('mine'); // 'mine' | 'all'
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    setLoading(true);
    const params = tab === 'mine' ? { mine: 'true' } : { sortBy: 'upvotes' };
    const { data } = await api.get('/complaints', { params });
    setComplaints(data.complaints);
    setLoading(false);
  };

  useEffect(() => { fetchComplaints(); }, [tab]);

  return (
    <div className="max-w-3xl mx-auto mt-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold">
          {tab === 'mine' ? 'My complaints' : 'All complaints nearby'}
        </h1>
        <Link
          to="/report"
          className="bg-civic-amber text-civic-navy px-4 py-2 rounded-md font-medium text-sm hover:opacity-90"
        >
          + Report new issue
        </Link>
      </div>

      <div className="flex gap-2 mb-6 border-b border-civic-navy/10">
        {['mine', 'all'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${
              tab === t ? 'border-civic-amber text-civic-navy' : 'border-transparent text-civic-navy/50'
            }`}
          >
            {t === 'mine' ? 'My reports' : 'Community feed'}
          </button>
        ))}
      </div>

      {loading && <p className="text-civic-navy/50">Loading...</p>}
      {!loading && complaints.length === 0 && (
        <p className="text-civic-navy/50">
          {tab === 'mine' ? "You haven't reported any issues yet." : 'No complaints found.'}
        </p>
      )}

      <div className="space-y-3">
        {complaints.map((c) => (
          <ComplaintCard key={c._id} complaint={c} onUpdate={fetchComplaints} />
        ))}
      </div>
    </div>
  );
}
