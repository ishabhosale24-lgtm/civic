import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useEffect } from 'react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

export default function TrackComplaint() {
  const { trackingId: paramId } = useParams();
  const [trackingId, setTrackingId] = useState(paramId || '');
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const search = async (id) => {
    setError('');
    setLoading(true);
    setComplaint(null);
    try {
      const { data } = await api.get(`/complaints/track/${id}`);
      setComplaint(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Complaint not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (paramId) search(paramId); }, [paramId]);

  return (
    <div className="max-w-lg mx-auto mt-16 px-4">
      <h1 className="font-display text-2xl font-semibold mb-2">Track a complaint</h1>
      <p className="text-civic-navy/60 text-sm mb-6">
        No account needed. Enter the tracking ID from your complaint receipt.
      </p>

      <form onSubmit={(e) => { e.preventDefault(); search(trackingId); }} className="flex gap-2 mb-6">
        <input
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
          placeholder="e.g. CIV-A1B2C3D"
          className="flex-1 border border-civic-navy/20 rounded-md px-3 py-2"
        />
        <button className="bg-civic-navy text-white px-5 py-2 rounded-md font-medium">
          {loading ? '...' : 'Track'}
        </button>
      </form>

      {error && <p className="text-civic-rust text-sm">{error}</p>}

      {complaint && (
        <div className="bg-white border border-civic-navy/10 rounded-lg p-6">
          <div className="flex justify-between items-start mb-3">
            <h2 className="font-display text-lg font-semibold">{complaint.title}</h2>
            <StatusBadge status={complaint.status} />
          </div>
          <p className="text-sm text-civic-navy/50 mb-4">
            {complaint.ward} - Filed {new Date(complaint.createdAt).toLocaleDateString()}
          </p>
          <ul className="space-y-2">
            {complaint.statusHistory?.map((h, i) => (
              <li key={i} className="text-sm">
                <span className="text-civic-navy/40">{new Date(h.changedAt).toLocaleDateString()}</span>
                {' - '}
                <span className="capitalize font-medium">{h.status.replace('_', ' ')}</span>
                {h.note && <> ({h.note})</>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
