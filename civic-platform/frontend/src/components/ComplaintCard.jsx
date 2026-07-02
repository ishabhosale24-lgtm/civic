import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import api from '../api/axios';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const CATEGORY_LABELS = {
  pothole: 'Pothole',
  streetlight: 'Streetlight',
  garbage: 'Garbage',
  water_leak: 'Water Leak',
  illegal_dumping: 'Illegal Dumping',
  other: 'Other',
};

export default function ComplaintCard({ complaint, onUpdate }) {
  const { user } = useAuth();
  const [upvotes, setUpvotes] = useState(complaint.upvotes?.length || complaint.upvoteCount || 0);
  const [upvoted, setUpvoted] = useState(complaint.upvotes?.includes(user?._id));
  const [loading, setLoading] = useState(false);

  const handleUpvote = async (e) => {
    e.preventDefault();
    if (!user || loading) return;
    setLoading(true);
    try {
      const { data } = await api.put(`/complaints/${complaint._id}/upvote`);
      setUpvotes(data.upvoteCount);
      setUpvoted(data.upvoted);
      onUpdate?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Link
      to={`/complaints/${complaint._id}`}
      className="block bg-white border border-civic-navy/10 rounded-lg p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-wide text-civic-slate font-semibold">
              {CATEGORY_LABELS[complaint.category] || complaint.category}
            </span>
          </div>
          <h3 className="font-display font-semibold text-lg truncate">{complaint.title}</h3>
          <p className="text-sm text-civic-navy/60 mt-1">
            {complaint.ward} - {new Date(complaint.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex flex-col items-center gap-2 shrink-0">
          <StatusBadge status={complaint.status} />
          <button
            onClick={handleUpvote}
            disabled={!user}
            className={`flex flex-col items-center px-2 py-1 rounded border text-xs font-semibold ${
              upvoted
                ? 'bg-civic-amber/20 border-civic-amber text-civic-amber'
                : 'border-civic-navy/20 text-civic-navy/60 hover:border-civic-amber'
            }`}
          >
            Up {upvotes}
          </button>
        </div>
      </div>
    </Link>
  );
}
