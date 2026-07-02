import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'admin') navigate('/admin');
      else if (['officer', 'department_head'].includes(user.role)) navigate('/officer');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white p-8 rounded-lg border border-civic-navy/10">
      <h1 className="font-display text-2xl font-semibold mb-6">Log in to CivicTrack</h1>

      {error && <p className="bg-civic-rust/10 text-civic-rust text-sm p-3 rounded mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium block mb-1">Email</label>
          <input
            type="email"
            required
            className="w-full border border-civic-navy/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-civic-amber"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Password</label>
          <input
            type="password"
            required
            className="w-full border border-civic-navy/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-civic-amber"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-civic-navy text-white py-2 rounded-md font-medium hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p className="text-sm text-civic-navy/60 mt-4">
        No account? <Link to="/register" className="text-civic-amber font-medium">Sign up</Link>
      </p>

      <div className="mt-6 pt-4 border-t border-civic-navy/10 text-xs text-civic-navy/50">
        Demo logins (after running <code>npm run seed</code>): <br />
        admin@civic.gov · officer@civic.gov · citizen@example.com <br />
        password: password123
      </div>
    </div>
  );
}
