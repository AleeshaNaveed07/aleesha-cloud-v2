import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import { authService } from '../../services/authService';
import { PublicPage } from '../../types/cloud';
import { isValidEmail } from '../../utils/format';
import { Button } from '../ui/Button';
import { AuthLayout } from './AuthLayout';

interface ForgotPasswordPageProps {
  onNavigate: (page: PublicPage) => void;
  onOpenSupabaseConfig: () => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  onNavigate,
  onOpenSupabaseConfig,
}) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setLoading(true);
    const result = await authService.sendPasswordReset(email.trim());
    setLoading(false);

    if (!result.ok) {
      setError(result.error ?? 'Unable to send reset link.');
      return;
    }

    setSent(true);
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter the email address associated with your Aleesha Cloud account and we will send a recovery link."
      onNavigate={onNavigate}
      onOpenSupabaseConfig={onOpenSupabaseConfig}
    >
      {sent ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            <span className="p-2 rounded-full bg-emerald-100 text-emerald-600 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </span>
            <div>
              <p className="font-semibold">Check your inbox</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                If an account exists for <span className="font-semibold">{email.trim()}</span>, a
                password reset link has been sent. Clicking the link will open your Update Password
                page.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            <Button variant="secondary" className="w-full" onClick={() => onNavigate('login')}>
              Return to Sign In
            </Button>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 py-1 cursor-pointer"
            >
              Send to a different email
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100">
            <span className="p-2.5 rounded-full bg-indigo-100 text-indigo-600 shrink-0">
              <Mail className="w-4 h-4" aria-hidden="true" />
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              You will receive a one-time recovery link redirecting to{' '}
              <span className="font-mono text-indigo-700">/update-password</span>.
            </p>
          </div>

          <div>
            <label htmlFor="reset-email" className="block text-sm font-medium text-slate-800">
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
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
            Send Reset Link
          </Button>

          <p className="pt-2 text-center text-sm text-slate-600">
            Remembered your password?{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Sign in
            </button>
          </p>
        </form>
      )}
    </AuthLayout>
  );
};
