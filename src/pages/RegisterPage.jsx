import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await authApi.register({
        username: form.username.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim() || null,
        password: form.password,
        confirm_password: form.confirm_password,
      });
      if (form.email.trim()) {
        navigate('/verify', { state: { email: form.email.trim() } });
      } else {
        navigate('/login');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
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
            <h1 className="font-headline text-headline-md text-on-surface">Create an account</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Join Tava to order seasonal dishes and manage your dining wallet.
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
                maxLength={20}
                value={form.username}
                onChange={handleChange('username')}
                placeholder="amira_k"
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Full Name</span>
              <input
                type="text"
                required
                maxLength={255}
                value={form.full_name}
                onChange={handleChange('full_name')}
                placeholder="Amira Karimova"
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Email <span className="text-muted font-normal">(optional)</span>
              </span>
              <input
                type="email"
                maxLength={254}
                value={form.email}
                onChange={handleChange('email')}
                placeholder="amira@tava.kitchen"
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Password</span>
                <input
                  type="password"
                  required
                  maxLength={128}
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="••••••••"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Confirm Password</span>
                <input
                  type="password"
                  required
                  value={form.confirm_password}
                  onChange={handleChange('confirm_password')}
                  placeholder="••••••••"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">
                {submitting ? 'Creating account...' : 'Create Account'}
              </span>
            </button>
          </form>

          <footer className="pt-4 border-t border-outline-variant text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-label text-label-lg text-primary hover:text-primary-hover"
              >
                Sign In
              </Link>
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
