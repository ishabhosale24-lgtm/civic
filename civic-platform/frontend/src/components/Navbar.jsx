import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="bg-civic-navy text-civic-paper px-6 py-4 flex items-center justify-between">
      <Link to="/" className="font-display text-xl font-semibold tracking-tight">
        Civic<span className="text-civic-amber">Track</span>
      </Link>

      <div className="flex items-center gap-6 text-sm font-medium">
        <Link to="/track" className="hover:text-civic-amber transition-colors">
          Track a complaint
        </Link>

        {!user && (
          <>
            <Link to="/login" className="hover:text-civic-amber transition-colors">Log in</Link>
            <Link
              to="/register"
              className="bg-civic-amber text-civic-navy px-4 py-2 rounded-md hover:opacity-90 transition"
            >
              Sign up
            </Link>
          </>
        )}

        {user?.role === 'citizen' && (
          <>
            <Link to="/dashboard" className="hover:text-civic-amber transition-colors">My complaints</Link>
            <Link
              to="/report"
              className="bg-civic-amber text-civic-navy px-4 py-2 rounded-md hover:opacity-90 transition"
            >
              Report an issue
            </Link>
          </>
        )}

        {(user?.role === 'officer' || user?.role === 'department_head') && (
          <Link to="/officer" className="hover:text-civic-amber transition-colors">Officer dashboard</Link>
        )}

        {user?.role === 'admin' && (
          <Link to="/admin" className="hover:text-civic-amber transition-colors">Admin dashboard</Link>
        )}

        {user && (
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="text-civic-paper/70 hover:text-civic-rust transition-colors"
          >
            Log out
          </button>
        )}
      </div>
    </nav>
  );
}
