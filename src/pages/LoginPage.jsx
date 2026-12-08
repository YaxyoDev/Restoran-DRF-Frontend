import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-11 h-11 rounded-lg bg-terracotta text-on-terracotta flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              skillet
            </span>
          </div>
          <span className="font-headline text-headline-md text-on-background">Tava</span>
        </div>

        <main className="bg-surface text-on-surface border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-on-surface">Welcome back</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Sign in to browse today’s menu and manage your orders.
            </p>
          </header>

          {error && (
            <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-3.5 py-2.5 font-body text-body-md">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Username</span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="buzzy"
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none transition-colors duration-state-change"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none transition-colors duration-state-change"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">
                {submitting ? 'Signing in...' : 'Sign In'}
              </span>
            </button>
          </form>

          <footer className="pt-4 border-t border-outline-variant text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              Don’t have an account?{' '}
              <Link
                to="/register"
                className="font-label text-label-lg text-primary hover:text-primary-hover"
              >
                Register
              </Link>
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
