import React from 'react';
import { PublicPage } from '../../types/cloud';
import { AleeshaLogo } from '../ui/AleeshaLogo';

interface LandingFooterProps {
  onNavigate: (page: PublicPage) => void;
  onOpenDashboard: () => void;
  isAdmin?: boolean;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onNavigate,
  onOpenDashboard,
  isAdmin = false,
}) => {
  const go = (page: PublicPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <AleeshaLogo />
            <p className="mt-4 max-w-md text-sm text-slate-600 leading-relaxed">
              Private multi-user cloud storage engineered for individuals and modern organizations.
              Organize files into structured folders, monitor storage quotas in real time, and
              enforce strict tenant isolation.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Data isolation enforced through Supabase Authentication and PostgreSQL Row Level Security.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <button type="button" onClick={() => go('home')} className="hover:text-blue-600 cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('about')} className="hover:text-blue-600 cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('services')} className="hover:text-blue-600 cursor-pointer">
                  Services
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('pricing')} className="hover:text-blue-600 cursor-pointer">
                  Pricing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('contact')} className="hover:text-blue-600 cursor-pointer">
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account & Workspaces</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <button type="button" onClick={() => go('login')} className="hover:text-blue-600 cursor-pointer">
                  Sign In
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('signup')} className="hover:text-blue-600 cursor-pointer">
                  Create Account
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('forgot-password')} className="hover:text-blue-600 cursor-pointer">
                  Reset Password
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenDashboard} className="hover:text-blue-600 cursor-pointer">
                  {isAdmin ? 'Admin Console' : 'User Dashboard'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Aleesha Cloud. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span aria-hidden="true">·</span>
            <span>Terms of Service</span>
            <span aria-hidden="true">·</span>
            <span>support@aleeshacloud.com</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
