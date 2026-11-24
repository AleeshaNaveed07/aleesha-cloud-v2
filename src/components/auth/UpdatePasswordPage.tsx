import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { authService } from '../../services/authService';
import { PublicPage } from '../../types/cloud';
import { Button } from '../ui/Button';
import { AuthLayout } from './AuthLayout';

interface UpdatePasswordPageProps {
  onNavigate: (page: PublicPage) => void;
  onPasswordUpdated: () => void;
  onOpenSupabaseConfig: () => void;
  hasRecoverySession?: boolean;
  sessionChecking?: boolean;
}

function readUrlAuthError(): string {
  if (typeof window === 'undefined') return '';
  const searchParams = new URLSearchParams(window.location.search);
  const hashRaw = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hashRaw);

  return (
    hashParams.get('error_description') ||
    searchParams.get('error_description') ||
    hashParams.get('error') ||
    searchParams.get('error') ||
    ''
  );
}

export const UpdatePasswordPage: React.FC<UpdatePasswordPageProps> = ({
  onNavigate,
  onPasswordUpdated,
  onOpenSupabaseConfig,
  hasRecoverySession = true,
  sessionChecking = false,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(false);

  const urlAuthError = useMemo(() => readUrlAuthError(), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const res = await authService.updatePassword(password);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? 'Unable to update password.');
      return;
    }

    setUpdated(true);
  };

  return (
    <AuthLayout
      title="Update your password"
      subtitle="Enter a strong new password for your Aleesha Cloud account."
      onNavigate={onNavigate}
      onOpenSupabaseConfig={onOpenSupabaseConfig}
    >
      {sessionChecking ? (
        <div className="py-8 flex flex-col items-center justify-center gap-3 text-sm text-slate-600">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" aria-hidden="true" />
          <span>Verifying your recovery link...</span>
        </div>
      ) : updated ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            <span className="p-2 rounded-full bg-emerald-100 text-emerald-600 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </span>
            <div>
              <p className="font-semibold">Password updated</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                Your password has been updated successfully. You can now continue into your
                workspace.
              </p>
            </div>
          </div>
          <Button className="w-full" size="lg" onClick={onPasswordUpdated}>
            Continue to Workspace
          </Button>
        </div>
      ) : urlAuthError || !hasRecoverySession ? (
        <div className="space-y-4">
          <div
            className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900"
            role="alert"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <p className="font-semibold">Recovery link invalid or expired</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                {urlAuthError ||
                  'Open this page from a fresh password reset email link, or request a new recovery link below.'}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            <Button className="w-full" onClick={() => onNavigate('forgot-password')}>
              Request New Reset Link
            </Button>
            <Button variant="secondary" className="w-full" onClick={() => onNavigate('login')}>
              Back to Sign In
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100">
            <span className="p-2.5 rounded-full bg-indigo-100 text-indigo-600 shrink-0">
              <KeyRound className="w-4 h-4" aria-hidden="true" />
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              Recovery session verified. Choose a new password of at least 8 characters.
            </p>
          </div>

          <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-slate-800">
              New Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-3.5 py-2.5 pr-10 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm-new-password"
              className="block text-sm font-medium text-slate-800"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-new-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>

          {error && (
            <div
              className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Update Password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
};
