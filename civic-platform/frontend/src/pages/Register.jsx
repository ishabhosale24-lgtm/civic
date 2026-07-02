import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', ward: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, type = 'text', required = true) => (
    <div>
      <label className="text-sm font-medium block mb-1">{label}</label>
      <input
        type={type}
        required={required}
        className="w-full border border-civic-navy/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-civic-amber"
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </div>
  );

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-lg border border-civic-navy/10">
      <h1 className="font-display text-2xl font-semibold mb-6">Create your citizen account</h1>

      {error && <p className="bg-civic-rust/10 text-civic-rust text-sm p-3 rounded mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {field('Full name', 'name')}
        {field('Email', 'email', 'email')}
        {field('Password', 'password', 'password')}
        {field('Phone (optional)', 'phone', 'text', false)}
        {field('Ward (e.g. Ward 3)', 'ward', 'text', false)}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-civic-navy text-white py-2 rounded-md font-medium hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Sign up'}
        </button>
      </form>

      <p className="text-sm text-civic-navy/60 mt-4">
        Already have an account? <Link to="/login" className="text-civic-amber font-medium">Log in</Link>
      </p>
    </div>
  );
}
