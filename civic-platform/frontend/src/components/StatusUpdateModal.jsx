import { useState } from 'react';
import api from '../api/axios';

const STATUS_OPTIONS = ['acknowledged', 'in_progress', 'resolved', 'rejected'];

export default function StatusUpdateModal({ complaint, onClose, onUpdated }) {
  const [status, setStatus] = useState(complaint.status);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('status', status);
      fd.append('note', note);
      if (photo) fd.append('images', photo);

      await api.put(`/complaints/${complaint._id}/status`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onUpdated();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-civic-navy/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="font-display text-xl font-semibold mb-1">Update status</h2>
        <p className="text-sm text-civic-navy/50 mb-4 truncate">{complaint.title}</p>

        {error && <p className="bg-civic-rust/10 text-civic-rust text-sm p-3 rounded mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1">New status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border border-civic-navy/20 rounded-md px-3 py-2"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Note (visible to citizen)</label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Crew dispatched, expected completion tomorrow"
              className="w-full border border-civic-navy/20 rounded-md px-3 py-2"
            />
          </div>

          {status === 'resolved' && (
            <div>
              <label className="text-sm font-medium block mb-1">Completion photo</label>
              <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} className="text-sm" />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-civic-navy/20 py-2 rounded-md font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-civic-navy text-white py-2 rounded-md font-medium disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
