import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const ADMIN_LINKS = [
  { to: '/admin/dishes', label: 'Dishes Management', icon: 'restaurant_menu' },
  { to: '/admin/categories', label: 'Categories', icon: 'category' },
  { to: '/admin/orders', label: 'Orders Management', icon: 'receipt_long' },
];

export default function AdminLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background">
      {/* Desktop Sidebar */}
      <aside className="w-64 shrink-0 bg-surface border-r border-outline-variant min-h-screen hidden lg:flex flex-col justify-between p-5">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-2">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-terracotta text-on-terracotta flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  skillet
                </span>
              </div>
              <span className="font-headline text-headline-sm text-on-surface">Tava</span>
            </Link>
            <span className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-sm">
              Admin
            </span>
          </div>

          <nav aria-label="Admin navigation" className="flex flex-col gap-1">
            {ADMIN_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center gap-3 px-3 py-2.5 rounded-lg bg-terracotta-soft text-on-terracotta-soft font-label text-label-lg'
                    : 'flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change'
                }
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-outline-variant">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Menu</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Admin Header */}
      <header className="lg:hidden h-16 bg-surface border-b border-outline-variant px-4 flex items-center justify-between sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-terracotta text-on-terracotta flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              skillet
            </span>
          </div>
          <span className="font-headline text-headline-sm text-on-surface">Tava Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle admin menu"
          className="w-9 h-9 rounded border border-outline-variant flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            menu
          </span>
        </button>
      </header>

      {mobileOpen && (
        <div className="lg:hidden bg-surface border-b border-outline-variant px-4 py-3 flex flex-col gap-1">
          {ADMIN_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                isActive
                  ? 'px-3 py-2 rounded bg-terracotta-soft text-on-terracotta-soft font-label text-label-lg'
                  : 'px-3 py-2 rounded text-on-surface-variant font-label text-label-lg'
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="px-3 py-2 rounded text-on-surface-variant font-label text-label-lg"
          >
            Back to Menu
          </Link>
        </div>
      )}

      {/* Main Admin Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
