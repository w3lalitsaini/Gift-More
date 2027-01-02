import { AnimatePresence, motion } from 'framer-motion';
import {
  Gift,
  Home,
  Info,
  LayoutGrid,
  LogOut,
  Menu,
  PackageSearch,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import * as React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStoreSettings } from '@/app/StoreSettingsContext';
import { Button } from '@/components/ui/button';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import { useCart } from '@/features/cart/CartContext';
import { cn } from '@/utils/cn';
import { formatINR } from '@/utils/formatCurrency';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/shop', label: 'Shop All', icon: Gift },
  { to: '/categories', label: 'Categories', icon: LayoutGrid },
  { to: '/customize', label: 'Customize a Gift', icon: Sparkles },
  { to: '/track-order', label: 'Track Order', icon: PackageSearch },
  { to: '/about', label: 'About Us', icon: Info },
  { to: '/contact', label: 'Contact', icon: Phone },
];

export function Navbar() {
  const navigate = useNavigate();
  const { totalItems, openDrawer } = useCart();
  const { settings } = useStoreSettings();
  const { admin: currentUser, logout } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  React.useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const announcement =
    settings.announcementText ||
    `Free delivery on orders above ${formatINR(settings.freeDeliveryThreshold)} • Cash on Delivery Available`;

  const isStaff =
    currentUser?.role === 'owner' || currentUser?.role === 'manager';

  return (
    <>
      <div className="bg-rose-dark px-4 py-2 text-center text-xs font-medium tracking-wide text-white">
        {announcement}
      </div>

      <header className="sticky top-0 z-40 border-b border-sand-border bg-ivory shadow-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>

          <Link
            to="/"
            className="shrink-0 font-serif text-2xl font-semibold tracking-tight text-espresso sm:text-3xl"
          >
            Gift <span className="italic text-rose-dark">&amp;</span> more
          </Link>

          <form
            onSubmit={handleSearch}
            className="hidden max-w-md flex-1 items-center lg:flex"
          >
            <div className="relative w-full">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for the perfect gift..."
                aria-label="Search gifts"
                className="h-10 w-full rounded-full border border-sand-border bg-cream pl-10 pr-4 text-sm text-espresso placeholder:text-cocoa/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
              />
            </div>
          </form>

          <div className="flex items-center gap-1 sm:gap-2.5">
            <Link
              to="/track-order"
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-espresso hover:bg-sand/60 sm:inline-flex"
            >
              <PackageSearch className="h-4 w-4 text-rose-dark" aria-hidden="true" />
              <span>Track Order</span>
            </Link>

            {currentUser ? (
              <div className="inline-flex items-center gap-1">
                <Link
                  to={isStaff ? '/admin' : '/'}
                  aria-label={isStaff ? 'Admin Console' : currentUser.name}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-border bg-cream px-2.5 py-1.5 text-xs font-medium text-espresso hover:bg-sand/60 sm:px-3"
                >
                  <User className="h-4 w-4 text-rose-dark" aria-hidden="true" />
                  <span className="hidden sm:inline">{isStaff ? 'Admin' : currentUser.name.split(' ')[0]}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Sign out"
                  onClick={() => void logout()}
                  className="hidden sm:inline-flex"
                >
                  <LogOut className="h-4 w-4 text-cocoa" />
                </Button>
              </div>
            ) : (
              <Link to="/login" aria-label="Sign in">
                <Button variant="ghost" size="sm" className="px-2.5 sm:px-3">
                  <User className="h-4 w-4 text-rose-dark" aria-hidden="true" />
                  <span className="hidden sm:inline">Sign In</span>
                </Button>
              </Link>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={openDrawer}
              aria-label={`Open gift bag with ${totalItems} items`}
              className="relative px-3 sm:px-3.5"
            >
              <ShoppingBag className="h-4 w-4 text-rose-dark" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span className="tabular-nums font-semibold text-rose-dark">
                ({totalItems})
              </span>
            </Button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-sand-border/60 bg-ivory px-4 py-2 lg:hidden">
          <form onSubmit={handleSearch} className="relative w-full">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mugs, frames, hampers..."
              aria-label="Search gifts on mobile"
              className="h-10 w-full rounded-full border border-sand-border bg-cream pl-10 pr-4 text-sm text-espresso placeholder:text-cocoa/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
            />
          </form>
        </div>

        <nav
          aria-label="Primary"
          className="hidden border-t border-sand-border bg-cream lg:block"
        >
          <div className="mx-auto flex h-11 max-w-7xl items-center justify-center gap-7 px-4 sm:px-6 lg:px-8">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-colors hover:text-rose-dark',
                      isActive ? 'text-rose-dark' : 'text-espresso'
                    )
                  }
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-espresso/40"
              onClick={() => setMobileOpen(false)}
            />
            <motion.nav
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative z-10 flex h-full w-72 flex-col bg-cream p-5 shadow-drawer"
              aria-label="Mobile navigation"
            >
              <div className="flex items-center justify-between border-b border-sand-border pb-4">
                <span className="font-serif text-2xl font-semibold text-espresso">
                  Gift &amp; more
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="mt-4 flex flex-col gap-1">
                {NAV_LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === '/'}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-base font-medium transition-colors',
                          isActive
                            ? 'bg-sand text-rose-dark'
                            : 'text-espresso hover:bg-sand/60'
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {link.label}
                    </NavLink>
                  );
                })}
                {currentUser ? (
                  <>
                    {isStaff && (
                      <NavLink
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-base font-medium text-rose-dark hover:bg-sand/60"
                      >
                        <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Admin Console
                      </NavLink>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        void logout();
                      }}
                      className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-left text-base font-medium text-cocoa hover:bg-sand/60"
                    >
                      <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Sign Out ({currentUser.name.split(' ')[0]})
                    </button>
                  </>
                ) : (
                  <NavLink
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-base font-medium text-espresso hover:bg-sand/60"
                  >
                    <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Sign In / Register
                  </NavLink>
                )}
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
