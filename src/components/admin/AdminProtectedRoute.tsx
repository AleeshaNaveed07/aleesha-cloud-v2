import React from 'react';
import { ArrowLeft, Loader2, LogIn, ShieldAlert } from 'lucide-react';
import { UserProfile } from '../../types/cloud';
import { AleeshaLogo } from '../ui/AleeshaLogo';
import { Button } from '../ui/Button';

interface AdminProtectedRouteProps {
  isAuthenticated: boolean;
  isLoading: boolean;
  currentUser: UserProfile;
  onGoHome: () => void;
  onGoDashboard: () => void;
  onGoLogin: () => void;
  children: React.ReactNode;
}

export const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({
  isAuthenticated,
  isLoading,
  currentUser,
  onGoHome,
  onGoDashboard,
  onGoLogin,
  children,
}) => {
  if (isLoading) {
    return (
      <div className="min-h-screen saas-dark-mesh flex flex-col items-center justify-center p-6 text-white">
        <AleeshaLogo tone="light" />
        <div className="mt-6 flex items-center gap-2.5 text-sm text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-blue-400" aria-hidden="true" />
          <span>Verifying administrator permissions...</span>
        </div>
      </div>
    );
  }

  const isAuthorizedAdmin =
    isAuthenticated && currentUser.role === 'admin' && currentUser.status === 'active';

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen saas-dark-mesh flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-[0_24px_48px_-12px_rgba(0,0,0,0.4)]">
          <div className="mx-auto w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>

          <p className="mt-5 text-xs font-mono text-red-600 font-semibold">
            403 · Restricted Administrative Route
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Access Denied</h1>

          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            {!isAuthenticated
              ? 'You must be signed in with an authorized administrator account to access /admin.'
              : currentUser.status !== 'active'
              ? 'Your account is currently suspended and cannot access administrative controls.'
              : 'Your account does not have administrator privileges required to view /admin. All platform management data is enforced by Supabase Row Level Security.'}
          </p>

          {isAuthenticated && (
            <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              Signed in as <span className="font-semibold text-slate-900">{currentUser.email}</span>{' '}
              · Role:{' '}
              <span className="font-mono uppercase text-slate-800">{currentUser.role}</span>
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            {!isAuthenticated ? (
              <Button onClick={onGoLogin} icon={<LogIn className="w-4 h-4" />}>
                Sign In as Admin
              </Button>
            ) : (
              <Button onClick={onGoDashboard}>Return to My Dashboard</Button>
            )}
            <Button
              variant="secondary"
              onClick={onGoHome}
              icon={<ArrowLeft className="w-4 h-4" />}
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
