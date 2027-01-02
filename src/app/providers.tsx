import { MotionConfig } from 'framer-motion';
import * as React from 'react';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ToastProvider } from '@/components/ui/ToastContext';
import { AdminAuthProvider } from '@/features/admin/auth/AdminAuthContext';
import { CartProvider } from '@/features/cart/CartContext';
import { StoreSettingsProvider } from './StoreSettingsContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AdminAuthProvider>
            <StoreSettingsProvider>
              <CartProvider>{children}</CartProvider>
            </StoreSettingsProvider>
          </AdminAuthProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
