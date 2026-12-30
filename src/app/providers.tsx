import { MotionConfig } from 'framer-motion';
import * as React from 'react';
import { AdminAuthProvider } from '@/features/admin/auth/AdminAuthContext';
import { CartProvider } from '@/features/cart/CartContext';
import { StoreSettingsProvider } from './StoreSettingsContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AdminAuthProvider>
        <StoreSettingsProvider>
          <CartProvider>{children}</CartProvider>
        </StoreSettingsProvider>
      </AdminAuthProvider>
    </MotionConfig>
  );
}
