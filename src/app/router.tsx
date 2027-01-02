import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';

const HomePage = lazy(() => import('@/pages/HomePage'));
const ShopPage = lazy(() => import('@/pages/ShopPage'));
const CategoriesPage = lazy(() => import('@/pages/CategoriesPage'));
const GalleryPage = lazy(() => import('@/pages/GalleryPage'));
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'));
const CustomizeGiftPage = lazy(() => import('@/pages/CustomizeGiftPage'));
const CartPage = lazy(() => import('@/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('@/pages/OrderConfirmationPage'));
const OrderTrackingPage = lazy(() => import('@/pages/OrderTrackingPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const FaqPage = lazy(() => import('@/pages/FaqPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('@/pages/admin/AdminProductsPage'));
const AdminCategoriesPage = lazy(() => import('@/pages/admin/AdminCategoriesPage'));
const AdminOrdersPage = lazy(() => import('@/pages/admin/AdminOrdersPage'));
const AdminCustomRequestsPage = lazy(() => import('@/pages/admin/AdminCustomRequestsPage'));
const AdminCustomersPage = lazy(() => import('@/pages/admin/AdminCustomersPage'));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'));

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-48 animate-pulse rounded-2xl bg-sand" />
    </div>
  );
}

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<PageFallback />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <StorefrontLayout />,
    children: [
      { index: true, element: withSuspense(<HomePage />) },
      { path: 'shop', element: withSuspense(<ShopPage />) },
      { path: 'categories', element: withSuspense(<CategoriesPage />) },
      { path: 'gallery', element: withSuspense(<GalleryPage />) },
      { path: 'product/:slug', element: withSuspense(<ProductDetailPage />) },
      { path: 'customize', element: withSuspense(<CustomizeGiftPage />) },
      { path: 'cart', element: withSuspense(<CartPage />) },
      { path: 'checkout', element: withSuspense(<CheckoutPage />) },
      { path: 'order-confirmation', element: withSuspense(<OrderConfirmationPage />) },
      { path: 'track-order', element: withSuspense(<OrderTrackingPage />) },
      { path: 'about', element: withSuspense(<AboutPage />) },
      { path: 'contact', element: withSuspense(<ContactPage />) },
      { path: 'faq', element: withSuspense(<FaqPage />) },
      { path: 'login', element: withSuspense(<AdminLoginPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
  {
    path: '/admin/login',
    element: withSuspense(<AdminLoginPage />),
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: withSuspense(<AdminDashboardPage />) },
      { path: 'products', element: withSuspense(<AdminProductsPage />) },
      { path: 'categories', element: withSuspense(<AdminCategoriesPage />) },
      { path: 'orders', element: withSuspense(<AdminOrdersPage />) },
      { path: 'custom-requests', element: withSuspense(<AdminCustomRequestsPage />) },
      { path: 'customers', element: withSuspense(<AdminCustomersPage />) },
      { path: 'settings', element: withSuspense(<AdminSettingsPage />) },
    ],
  },
]);
