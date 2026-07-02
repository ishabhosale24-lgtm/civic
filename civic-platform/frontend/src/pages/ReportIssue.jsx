import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const CATEGORIES = [
  { value: 'pothole', label: 'Pothole' },
  { value: 'streetlight', label: 'Broken Streetlight' },
  { value: 'garbage', label: 'Garbage / Waste' },
  { value: 'water_leak', label: 'Water Leak' },
  { value: 'illegal_dumping', label: 'Illegal Dumping' },
  { value: 'other', label: 'Other' },
];

export default function ReportIssue() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: 'pothole', ward: '', address: '' });
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const detectLocation = () => {
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setError('Could not get your location. Please allow location access, or enter address manually.');
        setLocating(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!coords) {
      setError('Please share your location before submitting.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('lat', coords.lat);
      fd.append('lng', coords.lng);
      images.forEach((img) => fd.append('images', img));

      const { data } = await api.post('/complaints', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/complaints/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white p-8 rounded-lg border border-civic-navy/10">
      <h1 className="font-display text-2xl font-semibold mb-1">Report a civic issue</h1>
      <p className="text-civic-navy/60 text-sm mb-6">
        Fill in the details below. A clear photo helps our AI route it to the right department faster.
      </p>

      {error && <p className="bg-civic-rust/10 text-civic-rust text-sm p-3 rounded mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium block mb-1">Category</label>
          <select
            className="w-full border border-civic-navy/20 rounded-md px-3 py-2"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Title</label>
          <input
            required
            placeholder="e.g. Large pothole outside Main Market"
            className="w-full border border-civic-navy/20 rounded-md px-3 py-2"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Description</label>
          <textarea
            required
            rows={3}
            placeholder="Describe the issue - size, severity, how long it's been there..."
            className="w-full border border-civic-navy/20 rounded-md px-3 py-2"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium block mb-1">Ward</label>
            <input
              placeholder="e.g. Ward 3"
              className="w-full border border-civic-navy/20 rounded-md px-3 py-2"
              value={form.ward}
              onChange={(e) => setForm({ ...form, ward: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Landmark / Address</label>
            <input
              placeholder="Nearest landmark"
              className="w-full border border-civic-navy/20 rounded-md px-3 py-2"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Location</label>
          <button
            type="button"
            onClick={detectLocation}
            className="text-sm border border-civic-navy/20 rounded-md px-4 py-2 hover:border-civic-amber transition"
          >
            {locating ? 'Detecting...' : coords ? `✓ Location captured (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})` : '📍 Use my current location'}
          </button>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Photos (helps AI auto-categorize)</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setImages(Array.from(e.target.files).slice(0, 4))}
            className="w-full text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-civic-amber text-civic-navy py-3 rounded-md font-semibold hover:opacity-90 transition disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit complaint'}
        </button>
      </form>
    </div>
  );
}
