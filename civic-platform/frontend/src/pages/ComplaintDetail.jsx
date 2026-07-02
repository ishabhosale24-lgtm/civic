import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

const STEPS = ['pending', 'acknowledged', 'in_progress', 'resolved'];

export default function ComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);

  useEffect(() => {
    api.get(`/complaints/${id}`).then(({ data }) => setComplaint(data));
  }, [id]);

  if (!complaint) return <p className="text-center mt-10 text-civic-navy/50">Loading...</p>;

  const currentStepIndex = STEPS.indexOf(complaint.status);

  return (
    <div className="max-w-2xl mx-auto mt-10 px-4">
      <div className="bg-white border border-civic-navy/10 rounded-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-xs uppercase tracking-wide text-civic-slate font-semibold">
              {complaint.category.replace('_', ' ')}
            </span>
            <h1 className="font-display text-2xl font-semibold mt-1">{complaint.title}</h1>
            <p className="text-sm text-civic-navy/50 mt-1">
              {complaint.ward} - Filed {new Date(complaint.createdAt).toLocaleDateString()} - ID {complaint.trackingId}
            </p>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <p className="text-civic-navy/80 mb-4">{complaint.description}</p>

        {complaint.images?.length > 0 && (
          <div className="flex gap-2 mb-6 overflow-x-auto">
            {complaint.images.map((img, i) => (
              <img key={i} src={img} alt="" className="h-32 w-32 object-cover rounded-md" />
            ))}
          </div>
        )}

        {!complaint.status.includes('rejected') && (
          <div className="mb-6">
            <h2 className="font-semibold text-sm mb-3">Progress</h2>
            <div className="flex items-center">
              {STEPS.map((step, i) => (
                <div key={step} className="flex items-center flex-1 last:flex-none">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      i <= currentStepIndex ? 'bg-civic-moss text-white' : 'bg-civic-navy/10 text-civic-navy/40'
                    }`}
                  >
                    {i <= currentStepIndex ? 'OK' : i + 1}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`h-0.5 flex-1 ${i < currentStepIndex ? 'bg-civic-moss' : 'bg-civic-navy/10'}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-civic-navy/50 mt-1">
              {STEPS.map((s) => <span key={s} className="capitalize">{s.replace('_', ' ')}</span>)}
            </div>
          </div>
        )}

        <div className="border-t border-civic-navy/10 pt-4">
          <h2 className="font-semibold text-sm mb-3">History</h2>
          <ul className="space-y-2">
            {complaint.statusHistory?.map((h, i) => (
              <li key={i} className="text-sm flex gap-3">
                <span className="text-civic-navy/40 w-32 shrink-0">
                  {new Date(h.changedAt).toLocaleString()}
                </span>
                <span>
                  <strong className="capitalize">{h.status.replace('_', ' ')}</strong>
                  {h.changedBy?.name && <> by {h.changedBy.name}</>}
                  {h.note && <> - {h.note}</>}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-civic-navy/10 pt-4 mt-4">
          <p className="text-xs text-civic-navy/50">
            Tracking ID: <span className="font-semibold text-civic-navy">{complaint.trackingId}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

