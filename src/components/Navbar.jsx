import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/format';

const NAV_ITEMS = [
  { to: '/', label: 'Menu', end: true },
  { to: '/orders', label: 'My Orders' },
  { to: '/cards', label: 'Cards' },
  { to: '/admin/dishes', label: 'Admin' },
];

export default function Navbar({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const displayName = user?.full_name?.trim() || user?.username || 'Guest';
  const username = user?.username || 'user';
  const initials = getInitials(user?.full_name, user?.username);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="h-16 bg-surface border-b border-outline-variant sticky top-0 z-30">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 lg:gap-8">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-lg bg-terracotta text-on-terracotta flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  skillet
                </span>
              </div>
              <span className="font-headline text-headline-sm text-on-surface">Tava</span>
            </Link>

            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    isActive
                      ? 'px-3 py-1.5 rounded bg-terracotta-soft text-on-terracotta-soft font-label text-label-lg'
                      : 'px-3 py-1.5 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change'
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low transition-colors duration-state-change cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-terracotta-soft text-on-terracotta-soft flex items-center justify-center font-label text-label-sm">
                  {initials}
                </div>
                <div className="hidden sm:flex flex-col items-start text-left">
                  <span className="font-label text-label-md text-on-surface leading-tight">
                    {displayName}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant leading-tight">
                    @{username}
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-[18px] text-on-surface-variant"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface border border-outline-variant rounded-lg shadow-sm py-1.5 z-40">
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 font-body text-body-md text-on-surface hover:bg-surface-container-low"
                  >
                    <span
                      className="material-symbols-outlined text-[18px] text-on-surface-variant"
                      aria-hidden="true"
                    >
                      person
                    </span>
                    <span>Profile</span>
                  </Link>
                  <div className="my-1 border-t border-outline-variant" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 font-body text-body-md text-error hover:bg-status-cancelled-bg text-left cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      logout
                    </span>
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface text-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-surface border-b border-outline-variant px-4 py-3 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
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
          </div>
        )}
      </header>

      {children}
    </div>
  );
}
