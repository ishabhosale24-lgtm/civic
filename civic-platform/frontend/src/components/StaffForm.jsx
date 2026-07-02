import { useState } from 'react';
import api from '../api/axios';

export default function StaffForm({ onCreated }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'officer', department: 'roads', ward: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    setSubmitting(true);
    try {
      await api.post('/admin/staff', form);
      setSuccess(`${form.role.replace('_', ' ')} account created for ${form.name}`);
      setForm({ name: '', email: '', password: '', role: 'officer', department: 'roads', ward: '' });
      onCreated?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create staff account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-civic-navy/10 rounded-lg p-6 space-y-4 max-w-md">
      <h2 className="font-display text-lg font-semibold">Add staff account</h2>
      {error && <p className="bg-civic-rust/10 text-civic-rust text-sm p-2 rounded">{error}</p>}
      {success && <p className="bg-civic-moss/10 text-civic-moss text-sm p-2 rounded">{success}</p>}

      <div className="grid grid-cols-2 gap-3">
        <input required placeholder="Name" className="border border-civic-navy/20 rounded-md px-3 py-2 col-span-2"
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required type="email" placeholder="Email" className="border border-civic-navy/20 rounded-md px-3 py-2 col-span-2"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input required type="password" placeholder="Temporary password" className="border border-civic-navy/20 rounded-md px-3 py-2 col-span-2"
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

        <select className="border border-civic-navy/20 rounded-md px-3 py-2"
          value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="officer">Officer</option>
          <option value="department_head">Department Head</option>
        </select>

        <select className="border border-civic-navy/20 rounded-md px-3 py-2"
          value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
          <option value="roads">Roads</option>
          <option value="sanitation">Sanitation</option>
          <option value="electricity">Electricity</option>
          <option value="water">Water</option>
          <option value="general">General</option>
        </select>

        <input placeholder="Ward (optional)" className="border border-civic-navy/20 rounded-md px-3 py-2 col-span-2"
          value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} />
      </div>

      <button type="submit" disabled={submitting}
        className="w-full bg-civic-navy text-white py-2 rounded-md font-medium disabled:opacity-50">
        {submitting ? 'Creating...' : 'Create account'}
      </button>
    </form>
  );
}
