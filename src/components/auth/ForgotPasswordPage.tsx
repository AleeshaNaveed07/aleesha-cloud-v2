import React, { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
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
      title="Reset your password"
      subtitle="Enter the email address associated with your Aleesha Cloud account."
      onNavigate={onNavigate}
      onOpenSupabaseConfig={onOpenSupabaseConfig}
    >
      {sent ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <p className="font-semibold">Reset link sent</p>
              <p className="mt-1 text-xs leading-relaxed">
                If an account exists for <span className="font-medium">{email}</span>, a password
                recovery link has been dispatched.
              </p>
            </div>
          </div>
          <Button variant="secondary" className="w-full" onClick={() => onNavigate('login')}>
            Return to Sign In
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          {error && (
            <div
              className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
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
              className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Sign in
            </button>
          </p>
        </form>
      )}
    </AuthLayout>
  );
};
