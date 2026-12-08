import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/format';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    username: '',
    full_name: '',
    email: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        username: user.username || '',
        full_name: user.full_name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await updateProfile({
        username: form.username.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim() || null,
      });
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-background">Account Settings</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Update your personal details and contact email.
        </p>
      </div>

      <section className="bg-surface border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex items-center gap-4 pb-6 border-b border-outline-variant">
          <div className="w-14 h-14 rounded-full bg-terracotta-soft text-on-terracotta-soft flex items-center justify-center font-headline text-headline-md">
            {getInitials(form.full_name, form.username)}
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-on-surface">
              {form.full_name || form.username}
            </span>
            <span className="font-mono text-mono-md text-on-surface-variant">
              @{form.username}
            </span>
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-4 py-3 font-body text-body-md">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-lg bg-status-paid-bg text-status-paid-text px-4 py-3 font-body text-body-md">
            {success}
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
              onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
              className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Full Name</span>
            <input
              type="text"
              maxLength={255}
              value={form.full_name}
              onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Email</span>
            <input
              type="email"
              maxLength={254}
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
            />
          </label>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
