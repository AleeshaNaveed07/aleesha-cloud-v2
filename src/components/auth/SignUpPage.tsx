import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { authService } from '../../services/authService';
import { PublicPage } from '../../types/cloud';
import { isValidEmail } from '../../utils/format';
import { Button } from '../ui/Button';
import { AuthLayout } from './AuthLayout';

interface SignUpPageProps {
  onNavigate: (page: PublicPage) => void;
  onAuthSuccess: (userId: string, email: string) => Promise<void> | void;
  onOpenSupabaseConfig: () => void;
}

export const SignUpPage: React.FC<SignUpPageProps> = ({
  onNavigate,
  onAuthSuccess,
  onOpenSupabaseConfig,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successEmail, setSuccessEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const result = await authService.signUp(fullName.trim(), email.trim(), password);

    if (!result.ok || !result.data) {
      setLoading(false);
      setError(result.error ?? 'Unable to create account.');
      return;
    }

    if (!result.data.needsEmailConfirmation && result.data.session) {
      await onAuthSuccess(result.data.user.id, result.data.user.email ?? email.trim());
      setLoading(false);
      return;
    }

    setLoading(false);
    setSuccessEmail(email.trim());
  };

  if (successEmail) {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle="Your Aleesha Cloud registration has been submitted."
        onNavigate={onNavigate}
        onOpenSupabaseConfig={onOpenSupabaseConfig}
      >
        <div className="py-4 space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <p className="font-semibold">Confirmation email sent</p>
              <p className="mt-1 text-xs leading-relaxed">
                Check <span className="font-medium">{successEmail}</span> to confirm your email and
                activate your 500 MB Beginner storage workspace.
              </p>
            </div>
          </div>
          <Button className="w-full" onClick={() => onNavigate('login')}>
            Continue to Sign In
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start with a private 500 MB Beginner cloud workspace."
      onNavigate={onNavigate}
      onOpenSupabaseConfig={onOpenSupabaseConfig}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="signup-name" className="block text-sm font-medium text-slate-800">
            Full Name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Aleesha Naveed"
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-sm font-medium text-slate-800">
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="block text-sm font-medium text-slate-800">
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full px-3.5 py-2.5 pr-10 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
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
          <label htmlFor="signup-confirm" className="block text-sm font-medium text-slate-800">
            Confirm Password
          </label>
          <input
            id="signup-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter your password"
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
          Create Free Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
        >
          Sign in
        </button>
      </p>
    </AuthLayout>
  );
};
