import { Lock } from 'lucide-react';
import * as React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import { requestAdminPasswordReset, resetAdminPassword } from '@/services/admin.api';
import { getApiErrorMessage } from '@/utils/error';

type AuthMode = 'login' | 'forgot' | 'reset';

export default function AdminLoginPage() {
  const { admin, isLoading, login } = useAdminAuth();
  const navigate = useNavigate();

  const [mode, setMode] = React.useState<AuthMode>('login');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [info, setInfo] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  if (!isLoading && admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setIsSubmitting(true);
    try {
      const msg = await requestAdminPasswordReset(email.trim());
      setInfo(msg);
      setMode('reset');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to send reset code.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setIsSubmitting(true);
    try {
      const msg = await resetAdminPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setInfo(msg);
      setPassword('');
      setOtp('');
      setNewPassword('');
      setMode('login');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not reset password.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md rounded-2xl border border-sand-border bg-ivory p-8 shadow-card">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sand text-rose-dark">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-espresso">
            Gift &amp; more Admin
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            {mode === 'login'
              ? 'Sign in to manage catalog and COD orders'
              : mode === 'forgot'
                ? 'Receive a 6-digit reset code via email'
                : 'Enter your email code and new password'}
          </p>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-espresso">
                Email
              </label>
              <Input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@giftandmore.in"
              />
            </div>

            <div>
              <label htmlFor="admin-pw" className="mb-1.5 block text-sm font-medium text-espresso">
                Password
              </label>
              <Input
                id="admin-pw"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {info && (
              <p role="status" className="text-sm font-medium text-sage">
                {info}
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm font-medium text-terracotta">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setInfo(null);
                setMode('forgot');
              }}
              className="block w-full text-center text-xs font-medium text-rose-dark hover:underline"
            >
              Forgot password?
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="mt-6 space-y-4">
            <div>
              <label htmlFor="fp-email" className="mb-1.5 block text-sm font-medium text-espresso">
                Admin Email
              </label>
              <Input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@giftandmore.in"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-terracotta">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Sending Code...' : 'Send Reset Code'}
            </Button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setMode('login');
              }}
              className="block w-full text-center text-xs font-medium text-cocoa hover:underline"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <div>
              <label htmlFor="rp-email" className="mb-1.5 block text-sm font-medium text-espresso">
                Admin Email
              </label>
              <Input
                id="rp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="rp-otp" className="mb-1.5 block text-sm font-medium text-espresso">
                6-Digit Code
              </label>
              <Input
                id="rp-otp"
                required
                pattern="\d{6}"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
              />
            </div>
            <div>
              <label htmlFor="rp-pw" className="mb-1.5 block text-sm font-medium text-espresso">
                New Password (min 8 chars)
              </label>
              <Input
                id="rp-pw"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            {info && (
              <p role="status" className="text-sm font-medium text-sage">
                {info}
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm font-medium text-terracotta">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Updating...' : 'Reset Password'}
            </Button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setMode('login');
              }}
              className="block w-full text-center text-xs font-medium text-cocoa hover:underline"
            >
              Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
