import * as React from 'react';
import { adminLogin, adminLogout, fetchAdminMe } from '@/services/admin.api';
import { AdminUser } from '@/types/settings';

interface AdminAuthContextValue {
  admin: AdminUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => Promise<void>;
}

const AdminAuthContext = React.createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = React.useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetchAdminMe()
      .then((user) => {
        if (active) setAdmin(user);
      })
      .catch(() => {
        if (active) setAdmin(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = React.useCallback(async (email: string, password: string) => {
    const user = await adminLogin(email, password);
    setAdmin(user);
    return user;
  }, []);

  const logout = React.useCallback(async () => {
    await adminLogout();
    setAdmin(null);
  }, []);

  const value = React.useMemo(
    () => ({ admin, isLoading, login, logout }),
    [admin, isLoading, login, logout]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = React.useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
