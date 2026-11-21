import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PublicPage } from '../../types/cloud';
import { AleeshaLogo } from '../ui/AleeshaLogo';
import { Button } from '../ui/Button';

interface LandingNavbarProps {
  currentPage: PublicPage;
  onNavigate: (page: PublicPage) => void;
  isAuthenticated: boolean;
  isAdmin?: boolean;
  onOpenDashboard: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: PublicPage; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'services', label: 'Services' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'contact', label: 'Contact Us' },
];

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  currentPage,
  onNavigate,
  isAuthenticated,
  isAdmin = false,
  onOpenDashboard,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PublicPage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryWorkspaceLabel = isAdmin ? 'Admin Console' : 'Dashboard';

  return (
    <header className="sticky top-0 z-40 saas-glass-header border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md cursor-pointer"
        >
          <AleeshaLogo />
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                  active
                    ? 'text-indigo-700 border-indigo-600'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                Log Out
              </button>
              <Button size="md" onClick={onOpenDashboard}>
                {primaryWorkspaceLabel}
              </Button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('login')}
                className={`px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded-xl ${
                  currentPage === 'login'
                    ? 'text-indigo-700 bg-indigo-50'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Login
              </button>
              <Button size="md" onClick={() => handleNav('signup')}>
                Sign Up
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                  active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-3 mt-2 border-t border-slate-200 grid grid-cols-2 gap-2.5">
            {isAuthenticated ? (
              <>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="w-full"
                >
                  Log Out
                </Button>
                <Button
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDashboard();
                  }}
                  className="w-full"
                >
                  {primaryWorkspaceLabel}
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" onClick={() => handleNav('login')} className="w-full">
                  Login
                </Button>
                <Button onClick={() => handleNav('signup')} className="w-full">
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
