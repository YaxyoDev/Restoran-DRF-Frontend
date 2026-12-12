import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../api/endpoints';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listCategories();
      setCategories(res?.results || []);
    } catch (err) {
      setError(err.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError('');
    try {
      await adminApi.createCategory({ name: name.trim() });
      setName('');
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Failed to create category');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-background">Categories</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Create and view dish categories for your restaurant menu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setName('');
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Add Category</span>
        </button>
      </header>

      {error && (
        <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-4 py-3 font-body text-body-md">
          {error}
        </div>
      )}

      <div className="bg-surface border border-outline-variant rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[420px]">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">ID</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Category Name</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={2} className="px-5 py-8 text-center font-body text-body-md text-muted">
                  Loading categories...
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-5 py-10 text-center font-body text-body-md text-muted">
                  No categories found. Click “Add Category” to create one.
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr
                  key={cat.id}
                  className="hover:bg-background transition-colors duration-state-change"
                >
                  <td className="px-5 py-4">
                    <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                      #{cat.id}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-label text-label-lg text-on-surface">{cat.name}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded-xl max-w-md w-full p-6 flex flex-col gap-5 shadow-lg"
          >
            <header className="flex items-center justify-between border-b border-outline-variant pb-4">
              <h2 className="font-headline text-headline-sm text-on-surface">Add Category</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Category Name</span>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Salads"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>

              <footer className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
