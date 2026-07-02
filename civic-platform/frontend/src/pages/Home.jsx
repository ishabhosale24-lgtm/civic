import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto mt-20 px-4 text-center">
      <span className="text-xs uppercase tracking-widest text-civic-amber font-semibold">
        Municipal issue reporting, made simple
      </span>
      <h1 className="font-display text-4xl md:text-5xl font-semibold mt-3 leading-tight">
        See a problem on your street?
        <br />Report it in under a minute.
      </h1>
      <p className="text-civic-navy/60 mt-4 max-w-xl mx-auto">
        Potholes, broken streetlights, garbage, water leaks — report it with a photo and location,
        and track exactly what your municipality is doing about it.
      </p>

      <div className="flex justify-center gap-4 mt-8">
        {user?.role === 'citizen' && (
          <Link to="/report" className="bg-civic-amber text-civic-navy px-6 py-3 rounded-md font-semibold">
            Report an issue
          </Link>
        )}
        {!user && (
          <Link to="/register" className="bg-civic-amber text-civic-navy px-6 py-3 rounded-md font-semibold">
            Get started
          </Link>
        )}
        <Link to="/track" className="border border-civic-navy/20 px-6 py-3 rounded-md font-semibold">
          Track a complaint
        </Link>
      </div>
    </div>
  );
}
