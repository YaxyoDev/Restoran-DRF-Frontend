import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi, menuApi, ordersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

export default function MenuOrderingPage() {
  const { user } = useAuth();
  const { items: cartItems, addItem, updateQuantity, clearCart, totalPrice } = useCart();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [images, setImages] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadMenu() {
      setLoading(true);
      setError('');
      try {
        const [catRes, dishRes, imgRes] = await Promise.allSettled([
          menuApi.getCategories(),
          menuApi.getDishes(),
          adminApi.listImages(),
        ]);
        if (!active) return;
        if (catRes.status === 'fulfilled') setCategories(catRes.value?.results || []);
        if (dishRes.status === 'fulfilled') setDishes(dishRes.value?.results || []);
        if (imgRes.status === 'fulfilled') setImages(imgRes.value?.results || []);
        if (catRes.status === 'rejected' && dishRes.status === 'rejected') {
          setError(dishRes.reason?.message || 'Failed to load menu');
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load menu');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMenu();
    return () => {
      active = false;
    };
  }, []);

  const imageUrlById = useMemo(() => {
    const map = {};
    images.forEach((img) => {
      map[img.id] = img.image;
    });
    return map;
  }, [images]);

  const categoryNameById = useMemo(() => {
    const map = {};
    categories.forEach((cat, idx) => {
      const id = cat.id ?? idx + 1;
      map[id] = cat.name;
    });
    return map;
  }, [categories]);

  const filteredDishes = useMemo(() => {
    if (selectedCategory === 'All') return dishes;
    return dishes.filter((d) => {
      const catId = d.category ?? d.Category;
      const catName = categoryNameById[catId] || `Category #${catId}`;
      return catName === selectedCategory;
    });
  }, [dishes, selectedCategory, categoryNameById]);

  const getQtyInCart = (dishId) =>
    cartItems.find((i) => i.dish === dishId)?.quantity || 0;

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0 || !user) return;
    setPlacingOrder(true);
    setError('');
    try {
      await ordersApi.create({
        user: user.id,
        total_price: totalPrice,
        items: cartItems.map((i) => ({
          dish: i.dish,
          quantity: i.quantity,
          price: i.price,
        })),
      });
      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(err.message || 'Could not place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Menu & Categories */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-on-background">
              Today’s Kitchen Menu
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Fresh seasonal plates prepared to order from our wood-fired kitchen.
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-4 py-3 font-body text-body-md">
              {error}
            </div>
          )}

          {/* Horizontal Scrollable Category Filter Pills */}
          <div
            role="tablist"
            aria-label="Dish categories"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`shrink-0 px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-on-surface text-surface'
                  : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              All
            </button>
            {categories.map((cat, idx) => (
              <button
                key={cat.id ?? `${cat.name}-${idx}`}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`shrink-0 px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                  selectedCategory === cat.name
                    ? 'bg-on-surface text-surface'
                    : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Dish Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-surface border border-outline-variant rounded-lg h-64 animate-pulse"
                />
              ))}
            </div>
          ) : filteredDishes.length === 0 ? (
            <div className="bg-surface border border-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[36px] text-muted">
                restaurant_menu
              </span>
              <h2 className="font-title text-title-md text-on-surface">No dishes available yet</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Add dishes in the Admin panel to see them here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
              {filteredDishes.map((dish) => {
                const qty = getQtyInCart(dish.id);
                const catId = dish.category ?? dish.Category;
                const catLabel = categoryNameById[catId] || `Category #${catId}`;
                const resolvedImg =
                  imageUrlById[dish.image] ||
                  (typeof dish.image === 'string' &&
                  (dish.image.startsWith('http') || dish.image.startsWith('/'))
                    ? dish.image
                    : null);

                return (
                  <article
                    key={dish.id}
                    className="bg-surface border border-outline-variant rounded-lg overflow-hidden flex flex-col justify-between h-full"
                  >
                    <div>
                      {resolvedImg ? (
                        <img
                          src={resolvedImg}
                          alt={dish.name}
                          className="w-full h-36 object-cover"
                        />
                      ) : (
                        <div className="w-full h-36 bg-surface-container-low flex items-center justify-center text-terracotta">
                          <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
                            lunch_dining
                          </span>
                        </div>
                      )}
                      <div className="p-4 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-sm">
                            {catLabel}
                          </span>
                          <span className="font-title text-title-md text-on-surface tabular-nums">
                            {formatPrice(dish.price)}
                          </span>
                        </div>
                        <h2 className="font-title text-title-md text-on-surface">{dish.name}</h2>
                      </div>
                    </div>

                    <footer className="px-4 pb-4 pt-2">
                      {qty > 0 ? (
                        <div className="w-full flex items-center justify-between rounded border border-outline-variant bg-surface-container-low px-2 py-1.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 rounded bg-surface border border-outline-variant text-on-surface flex items-center justify-center hover:bg-surface-container cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              remove
                            </span>
                          </button>
                          <span className="font-label text-label-lg text-on-surface tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.id, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center hover:bg-primary-hover cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              add
                            </span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addItem(dish)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors duration-state-change cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            add
                          </span>
                          <span>Add to Cart</span>
                        </button>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Sticky Cart Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
          <header className="flex items-center justify-between border-b border-outline-variant pb-4">
            <h2 className="font-headline text-headline-sm text-on-surface">Order Summary</h2>
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="font-label text-label-sm text-error hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </header>

          {cartItems.length === 0 ? (
            <div className="py-8 text-center flex flex-col items-center gap-2 text-on-surface-variant">
              <span className="material-symbols-outlined text-[32px] text-muted">
                shopping_bag
              </span>
              <p className="font-body text-body-md">Your cart is empty.</p>
              <p className="font-body text-body-sm text-muted">
                Select dishes from the menu to start an order.
              </p>
            </div>
          ) : (
            <>
              <ul className="flex flex-col gap-3 divide-y divide-outline-variant">
                {cartItems.map((item) => (
                  <li key={item.dish} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="font-label text-label-md text-on-surface">
                        {item.dish_name}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {formatPrice(item.price)} × {item.quantity}
                      </span>
                    </div>
                    <span className="font-label text-label-lg text-on-surface tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-outline-variant flex items-center justify-between">
                <span className="font-label text-label-lg text-on-surface-variant">Total</span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {formatPrice(totalPrice)}
                </span>
              </div>

              <button
                type="button"
                disabled={placingOrder}
                onClick={handlePlaceOrder}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change cursor-pointer"
              >
                <span>{placingOrder ? 'Placing Order...' : 'Place Order'}</span>
              </button>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
