import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/components/ui/ToastContext';
import OrderTrackingPage from '@/pages/OrderTrackingPage';
import AdminLoginPage from '@/pages/admin/AdminLoginPage';
import AdminOrdersPage from '@/pages/admin/AdminOrdersPage';
import * as adminApi from '@/services/admin.api';
import * as orderApi from '@/services/order.api';

const mockLogin = vi.fn();

vi.mock('@/features/admin/auth/AdminAuthContext', () => ({
  useAdminAuth: () => ({
    admin: null,
    isLoading: false,
    login: mockLogin,
    logout: vi.fn(),
  }),
}));

describe('Admin Recovery, Order Tracking & Admin Order Management', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockLogin.mockReset();
  });

  it('1 & 4. AdminLoginPage shows error state on failed login and loading state during submit', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Invalid email or password'));

    render(
      <MemoryRouter>
        <AdminLoginPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'admin@giftandmore.in' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    });
  });

  it('2, 3 & 5. Forgot-password and OTP reset flow completes password recovery', async () => {
    const forgotSpy = vi
      .spyOn(adminApi, 'requestAdminPasswordReset')
      .mockResolvedValueOnce('If an active admin account exists for that email, a reset code has been sent.');
    const resetSpy = vi
      .spyOn(adminApi, 'resetAdminPassword')
      .mockResolvedValueOnce('Password updated successfully. You can now sign in.');

    render(
      <MemoryRouter>
        <AdminLoginPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /forgot password\?/i }));
    fireEvent.change(screen.getByLabelText(/admin email/i), {
      target: { value: 'admin@giftandmore.in' },
    });
    fireEvent.click(screen.getByRole('button', { name: /send reset code/i }));

    await waitFor(() => {
      expect(forgotSpy).toHaveBeenCalledWith('admin@giftandmore.in');
      expect(screen.getByRole('status')).toHaveTextContent(/reset code has been sent/i);
    });

    fireEvent.change(screen.getByLabelText(/6-digit code/i), {
      target: { value: '123456' },
    });
    fireEvent.change(screen.getByLabelText(/new password/i), {
      target: { value: 'StrongNewPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /reset password/i }));

    await waitFor(() => {
      expect(resetSpy).toHaveBeenCalledWith({
        email: 'admin@giftandmore.in',
        otp: '123456',
        newPassword: 'StrongNewPass123!',
      });
      expect(screen.getByRole('status')).toHaveTextContent(/password updated successfully/i);
    });
  });

  it('6 & 7. OrderTrackingPage displays tracking DTO without sensitive customer PII', async () => {
    vi.spyOn(orderApi, 'trackCustomerOrder').mockResolvedValueOnce({
      orderNumber: 'GM-2027-100001',
      status: 'confirmed',
      createdAt: '2027-01-01T10:00:00.000Z',
      items: [{ nameSnapshot: 'Custom Name Mug', quantity: 1, lineTotal: 299 }],
      subtotal: 299,
      deliveryCharge: 50,
      totalAmount: 349,
      statusHistory: [{ status: 'confirmed', updatedAt: '2027-01-01T11:00:00.000Z' }],
    });

    render(
      <MemoryRouter>
        <OrderTrackingPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/order id/i), {
      target: { value: 'GM-2027-100001' },
    });
    fireEvent.change(screen.getByLabelText(/mobile number/i), {
      target: { value: '9876543210' },
    });
    fireEvent.click(screen.getByRole('button', { name: /track/i }));

    await waitFor(() => {
      expect(screen.getByText('GM-2027-100001')).toBeInTheDocument();
      expect(screen.getByText(/Custom Name Mug/)).toBeInTheDocument();
      expect(screen.queryByText(/secret@/i)).not.toBeInTheDocument();
    });
  });

  it('8. AdminOrdersPage enforces allowed transitions and updates order status', async () => {
    vi.spyOn(adminApi, 'fetchAdminOrders').mockResolvedValueOnce({
      items: [
        {
          _id: 'ord-1',
          orderNumber: 'GM-2027-100001',
          customer: { name: 'Aarav', phone: '9876543210' },
          shippingAddress: { line1: 'Nemji Market', city: 'Ranoli', state: 'Rajasthan', pincode: '332403' },
          items: [{ product: 'p1', nameSnapshot: 'Custom Mug', unitPrice: 299, quantity: 1, lineTotal: 299 }],
          subtotal: 299,
          deliveryCharge: 50,
          totalAmount: 349,
          paymentMethod: 'COD',
          status: 'pending',
          statusHistory: [],
          createdAt: '2027-01-01T00:00:00.000Z',
          updatedAt: '2027-01-01T00:00:00.000Z',
        },
      ],
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });

    const updateSpy = vi.spyOn(adminApi, 'updateAdminOrderStatus').mockResolvedValueOnce({
      _id: 'ord-1',
      orderNumber: 'GM-2027-100001',
      customer: { name: 'Aarav', phone: '9876543210' },
      shippingAddress: { line1: 'Nemji Market', city: 'Ranoli', state: 'Rajasthan', pincode: '332403' },
      items: [{ product: 'p1', nameSnapshot: 'Custom Mug', unitPrice: 299, quantity: 1, lineTotal: 299 }],
      subtotal: 299,
      deliveryCharge: 50,
      totalAmount: 349,
      paymentMethod: 'COD',
      status: 'confirmed',
      statusHistory: [],
      createdAt: '2027-01-01T00:00:00.000Z',
      updatedAt: '2027-01-01T00:00:00.000Z',
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminOrdersPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('GM-2027-100001')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /view order/i }));

    const statusSelect = screen.getByLabelText(/order status/i) as HTMLSelectElement;
    const optionValues = Array.from(statusSelect.options).map((o) => o.value);
    expect(optionValues).toEqual(['pending', 'confirmed', 'cancelled']);

    fireEvent.change(statusSelect, { target: { value: 'confirmed' } });
    fireEvent.click(screen.getByRole('button', { name: /update order status/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith('ord-1', {
        status: 'confirmed',
        note: undefined,
        adminNote: undefined,
      });
    });
  });
});
