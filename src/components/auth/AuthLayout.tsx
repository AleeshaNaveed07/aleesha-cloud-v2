import React from 'react';
import { ArrowLeft, Lock, ShieldCheck, HardDrive, SlidersHorizontal } from 'lucide-react';
import { isSupabaseReady } from '../../lib/supabase';
import { PublicPage } from '../../types/cloud';
import { AleeshaLogo } from '../ui/AleeshaLogo';
import { ConnectionBanner } from '../ui/ConnectionBanner';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  onNavigate: (page: PublicPage) => void;
  onOpenSupabaseConfig?: () => void;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  onNavigate,
  onOpenSupabaseConfig,
  children,
}) => {
  const connected = isSupabaseReady();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Panel */}
      <aside className="hidden lg:flex lg:col-span-5 saas-dark-mesh text-white p-10 xl:p-14 flex-col justify-between border-r border-slate-800">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
          >
            <AleeshaLogo tone="light" />
          </button>

          <h2 className="mt-12 text-3xl font-bold tracking-tight text-white leading-snug text-balance">
            Private cloud storage designed for every user and folder.
          </h2>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-md">
            Access your personal workspace, organize client deliverables, monitor storage limits,
            and scale smoothly from 500 MB to 20 GB.
          </p>
        </div>

        <div className="space-y-3 pt-8 border-t border-white/10">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
            <Lock className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Every user account is scoped by Supabase Authentication and Row Level Security.
            </p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Role-based workspace routing routes administrators directly to the Admin Console.
            </p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
            <HardDrive className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Beginner 500 MB free tier included upon account verification.
            </p>
          </div>
        </div>
      </aside>

      {/* Right Form Container */}
      <main className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between mb-8 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>

            <div className="flex items-center gap-3">
              {onOpenSupabaseConfig && (
                <button
                  type="button"
                  onClick={onOpenSupabaseConfig}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{connected ? 'Update Supabase Keys' : 'Configure Supabase'}</span>
                </button>
              )}
              <div className="lg:hidden">
                <AleeshaLogo showText={false} />
              </div>
            </div>
          </div>

          <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-6 sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
            <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>

            <div className="mt-5">
              <ConnectionBanner context="auth" onOpenConfig={onOpenSupabaseConfig} />
            </div>

            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
};
