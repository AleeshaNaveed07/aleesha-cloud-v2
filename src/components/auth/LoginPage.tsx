import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle, Info } from 'lucide-react';
import { authService } from '../../services/authService';
import { PublicPage } from '../../types/cloud';
import { isValidEmail } from '../../utils/format';
import { Button } from '../ui/Button';
import { AuthLayout } from './AuthLayout';

interface LoginPageProps {
  onNavigate: (page: PublicPage) => void;
  onAuthSuccess: (userId: string, email: string) => Promise<void> | void;
  onOpenSupabaseConfig: () => void;
  notice?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigate,
  onAuthSuccess,
  onOpenSupabaseConfig,
  notice,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const result = await authService.signIn(email.trim(), password);
    if (!result.ok || !result.data) {
      setLoading(false);
      setError(result.error ?? 'Unable to sign in.');
      return;
    }

    await onAuthSuccess(result.data.user.id, result.data.user.email ?? email.trim());
    setLoading(false);
  };

  return (
    <AuthLayout
      title="Sign in to Aleesha Cloud"
      subtitle="Enter your account credentials to open your private drive."
      onNavigate={onNavigate}
      onOpenSupabaseConfig={onOpenSupabaseConfig}
    >
      {notice && (
        <div className="mb-4 flex items-start gap-2.5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
          <span>{notice}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-slate-800">
            Email address
          </label>
          <input
            id="login-email"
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
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-800">
              Password
            </label>
            <button
              type="button"
              onClick={() => onNavigate('forgot-password')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>
          <div className="relative mt-1.5">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
          Sign In
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to Aleesha Cloud?{' '}
        <button
          type="button"
          onClick={() => onNavigate('signup')}
          className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
        >
          Create an account
        </button>
      </p>
    </AuthLayout>
  );
};
