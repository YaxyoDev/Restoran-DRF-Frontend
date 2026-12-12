import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi } from '../api/endpoints';
import { formatPrice } from '../utils/format';

export default function AdminDishesPage() {
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', category: '', image: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dishRes, catRes, imgRes] = await Promise.all([
        adminApi.listDishes(),
        adminApi.listCategories(),
        adminApi.listImages(),
      ]);
      setDishes(dishRes?.results || []);
      setCategories(catRes?.results || []);
      setImages(imgRes?.results || []);
    } catch (err) {
      setError(err.message || 'Failed to load dishes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const categoryNameById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [categories]);

  const imageUrlById = useMemo(() => {
    const map = {};
    images.forEach((img) => {
      map[img.id] = img.image;
    });
    return map;
  }, [images]);

  const openAddModal = () => {
    setEditingDish(null);
    const defaultCat = categories[0]?.id ?? '';
    setForm({
      name: '',
      price: '',
      category: defaultCat ? String(defaultCat) : '',
      image: '',
    });
    setSelectedFile(null);
    setPreviewUrl('');
    setModalOpen(true);
  };

  const openEditModal = (dish) => {
    setEditingDish(dish);
    const catId = dish.category ?? dish.Category ?? '';
    const imgId = dish.image !== undefined && dish.image !== null ? String(dish.image) : '';
    setForm({
      name: dish.name,
      price: String(dish.price),
      category: String(catId),
      image: imgId,
    });
    setSelectedFile(null);
    setPreviewUrl(imageUrlById[dish.image] || '');
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSelectExistingImage = (img) => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setForm((p) => ({ ...p, image: String(img.id) }));
    setPreviewUrl(img.image);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedFile && !form.image) {
      setError('Please upload an image or choose an existing one.');
      return;
    }

    setSaving(true);
    try {
      let imageId = form.image ? Number(form.image) : null;
      if (selectedFile) {
        const uploaded = await adminApi.uploadImage(selectedFile);
        imageId = uploaded.id;
      }

      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        category: Number(form.category),
        image: imageId,
      };

      if (editingDish) {
        await adminApi.updateDish(editingDish.id, payload);
      } else {
        await adminApi.createDish(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to save dish');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await adminApi.deleteDish(id);
      setDishes((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete dish');
    }
  };

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-background">Dishes Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Create, update, or remove dishes across your live restaurant menu.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Add Dish</span>
        </button>
      </header>

      {error && (
        <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-4 py-3 font-body text-body-md">
          {error}
        </div>
      )}

      <div className="bg-surface border border-outline-variant rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[660px]">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">ID</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Image</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Dish Name</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Category</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-on-surface-variant">
                <span className="font-label text-label-md">Price</span>
              </th>
              <th scope="col" className="px-5 py-3.5 text-right text-on-surface-variant">
                <span className="font-label text-label-md">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center font-body text-body-md text-muted">
                  Loading dishes...
                </td>
              </tr>
            ) : dishes.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center font-body text-body-md text-muted">
                  No dishes found. Click “Add Dish” to create one.
                </td>
              </tr>
            ) : (
              dishes.map((dish) => {
                const catId = dish.category ?? dish.Category;
                const resolvedImg =
                  imageUrlById[dish.image] ||
                  (typeof dish.image === 'string' && dish.image.startsWith('http')
                    ? dish.image
                    : null);

                return (
                  <tr
                    key={dish.id}
                    className="hover:bg-background transition-colors duration-state-change"
                  >
                    <td className="px-5 py-4">
                      <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                        #{dish.id}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {resolvedImg ? (
                        <img
                          src={resolvedImg}
                          alt={dish.name}
                          className="w-11 h-11 rounded object-cover border border-outline-variant"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded bg-surface-container-low text-muted flex items-center justify-center">
                          <span className="material-symbols-outlined text-[20px]">image</span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-label text-label-lg text-on-surface">{dish.name}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-sm">
                        {categoryNameById[catId] || `Category #${catId}`}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-body text-body-md text-on-surface tabular-nums">
                        {formatPrice(dish.price)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(dish)}
                          aria-label="Edit dish"
                          className="w-8 h-8 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low inline-flex items-center justify-center cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(dish.id)}
                          aria-label="Delete dish"
                          className="w-8 h-8 rounded border border-outline-variant bg-surface text-status-cancelled-text hover:bg-status-cancelled-bg inline-flex items-center justify-center cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Dish Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded-xl max-w-md w-full p-6 flex flex-col gap-5 shadow-lg max-h-[90vh] overflow-y-auto"
          >
            <header className="flex items-center justify-between border-b border-outline-variant pb-4">
              <h2 className="font-headline text-headline-sm text-on-surface">
                {editingDish ? 'Edit Dish' : 'Add Dish'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Dish Name</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Osh (Plov)"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Price</span>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="45000"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Category</span>
                {categories.length > 0 ? (
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="font-body text-body-sm text-status-cancelled-text">
                    No categories yet. Add a category first in Admin → Categories.
                  </p>
                )}
              </label>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">Dish Image</span>

                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-36 object-cover rounded-lg border border-outline-variant"
                  />
                )}

                <label className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-outline bg-surface-container-low px-4 py-4 cursor-pointer hover:border-terracotta transition-colors duration-state-change">
                  <span className="material-symbols-outlined text-[24px] text-terracotta">
                    cloud_upload
                  </span>
                  <span className="font-label text-label-md text-on-surface">
                    {selectedFile ? selectedFile.name : 'Upload image file'}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    PNG, JPG, WEBP
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {images.length > 0 && (
                  <div className="flex flex-col gap-1.5 pt-1">
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Or select an uploaded image:
                    </span>
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {images.map((img) => {
                        const isSelected = !selectedFile && String(img.id) === String(form.image);
                        return (
                          <button
                            key={img.id}
                            type="button"
                            onClick={() => handleSelectExistingImage(img)}
                            className={`shrink-0 w-12 h-12 rounded overflow-hidden border-2 cursor-pointer ${
                              isSelected ? 'border-terracotta' : 'border-outline-variant'
                            }`}
                          >
                            <img
                              src={img.image}
                              alt={`Image #${img.id}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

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
                  disabled={saving || categories.length === 0}
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Dish'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
