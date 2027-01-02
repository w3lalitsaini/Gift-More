import {
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import * as React from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import { cn } from '@/utils/cn';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/custom-requests', label: 'Custom Requests', icon: Sparkles },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/settings', label: 'Store Settings', icon: Settings },
];

export function AdminLayout() {
  const { pathname } = useLocation();
  const { admin, isLoading, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-sm text-cocoa">
        Verifying admin session...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  if (admin.role !== 'owner' && admin.role !== 'manager') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4">
        <div className="max-w-md rounded-2xl border border-sand-border bg-ivory p-8 text-center shadow-card">
          <h1 className="font-serif text-3xl font-semibold text-espresso">Admin Access Required</h1>
          <p className="mt-2 text-sm text-cocoa">
            Signed in as <strong>{admin.email}</strong> ({admin.role}). Promote this account&apos;s{' '}
            <code>role</code> to <code>owner</code> or <code>manager</code> in MongoDB to access the admin dashboard.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/">
              <Button variant="outline">Back to Storefront</Button>
            </Link>
            <Button onClick={() => void logout()}>Sign Out</Button>
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="border-b border-sand-border pb-4">
          <Link to="/admin" className="font-serif text-2xl font-semibold text-espresso">
            Gift &amp; more
          </Link>
          <p className="mt-0.5 text-xs text-cocoa">Admin Console • {admin.name}</p>
        </div>

        <nav aria-label="Admin navigation" className="mt-4 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-rose-dark text-white'
                      : 'text-espresso hover:bg-sand/70'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-sand-border pt-4">
        <Link
          to="/"
          target="_blank"
          className="flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-xs font-medium text-cocoa hover:bg-sand/60 hover:text-espresso"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          View Storefront
        </Link>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          onClick={() => void logout()}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream text-espresso">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sand-border bg-ivory lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-espresso/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-ivory shadow-drawer">
            <div className="flex justify-end p-2">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close sidebar"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-sand-border bg-ivory px-4 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open admin menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <span className="font-serif text-xl font-semibold text-espresso">Admin</span>
          <div className="w-11" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
