import React, { useState } from 'react';
import {
  ArrowRight,
  FolderKanban,
  Lock,
  Search,
  UploadCloud,
  Users,
  Check,
  HardDrive,
} from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../../constants/plans';
import { PublicPage } from '../../types/cloud';
import { Button } from '../ui/Button';

interface HomePageProps {
  onNavigate: (page: PublicPage) => void;
  onOpenDashboard: () => void;
  onSelectPlan: (planId: 'beginner' | 'silver' | 'gold') => void;
  isAuthenticated?: boolean;
  isAdmin?: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenDashboard,
  onSelectPlan,
  isAuthenticated = false,
  isAdmin = false,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Hero Section */}
      <section className="saas-hero-mesh border-b border-slate-200/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-indigo-700 tracking-tight">
                Private Multi-User Cloud Storage
              </p>
              <h1
                className="mt-3 text-slate-900 font-bold tracking-tight text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.8rem)' }}
              >
                Your private cloud drive, built for{' '}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  clarity and control
                </span>
                .
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Aleesha Cloud gives every account an isolated workspace to upload assets, organize
                nested directories, track byte-level quotas, and scale from 500 MB to 20 GB on
                demand.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {isAuthenticated ? (
                  <Button
                    size="lg"
                    onClick={onOpenDashboard}
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    {isAdmin ? 'Admin Console' : 'Open Dashboard'}
                  </Button>
                ) : (
                  <>
                    <Button
                      size="lg"
                      onClick={() => onNavigate('signup')}
                      icon={<ArrowRight className="w-4 h-4" />}
                    >
                      Create Free Account
                    </Button>
                    <Button variant="secondary" size="lg" onClick={onOpenDashboard}>
                      Open Dashboard
                    </Button>
                  </>
                )}
              </div>

              <div className="mt-9 pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                <span>Private tenant isolation</span>
                <span aria-hidden="true">·</span>
                <span>500 MB Beginner tier included</span>
                <span aria-hidden="true">·</span>
                <span>Role-verified Admin governance</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] lg:min-h-[450px] rounded-2xl overflow-hidden bg-[#0f172a] shadow-2xl shadow-indigo-950/20 ring-1 ring-slate-900/15 flex flex-col">
                <div className="h-9 px-4 bg-[#0f172a] border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    aleeshacloud.app / drive
                  </span>
                  <span className="w-8" aria-hidden="true" />
                </div>
                <div className="relative flex-1 min-h-0">
                  {!heroImgFailed ? (
                    <img
                      src="/src/assets/images/aleesha_cloud_hero_1795268074234.jpg"
                      alt="Aleesha Cloud engineering studio with modern workstations and cobalt glass partition"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 to-indigo-950 text-center">
                      <span className="p-3 rounded-full bg-indigo-500/20 text-indigo-300 mb-3">
                        <HardDrive className="w-8 h-8" />
                      </span>
                      <p className="text-sm font-semibold text-white">Aleesha Cloud Workspace</p>
                      <p className="mt-1 text-xs text-slate-400">Private Multi-User Storage Architecture</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Specification Strip */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white rounded-2xl p-5 shadow-md border-t-4 border-blue-500">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900">
                500 MB
              </p>
              <p className="mt-1 text-sm text-slate-600">Beginner starter quota</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-md border-t-4 border-indigo-500">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-indigo-700">
                5 GB – 20 GB
              </p>
              <p className="mt-1 text-sm text-slate-600">Silver & Gold scaling tiers</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-md border-t-4 border-violet-500">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900">
                Row-Level
              </p>
              <p className="mt-1 text-sm text-slate-600">Database & bucket access rules</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-md border-t-4 border-emerald-500">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900">
                100%
              </p>
              <p className="mt-1 text-sm text-slate-600">Private user file isolation</p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Asymmetric Bento Grid */}
      <section className="py-18 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-700">Core Capabilities</p>
            <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Everything required to store, organize, and govern cloud files.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 saas-dark-mesh text-white rounded-2xl p-8 shadow-xl shadow-slate-900/20 border-t-4 border-indigo-500 flex flex-col justify-between">
              <div>
                <div className="w-fit p-3 rounded-full bg-indigo-500/25 text-indigo-200 flex items-center justify-center">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-white">
                  01. Structured File Manager & Folder Hierarchy
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  Create nested folders, move assets cleanly across directories, inspect byte-level
                  sizes and upload timestamps, and switch seamlessly between visual file cards and
                  dense data tables.
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span>Drag-and-drop uploads</span>
                <span aria-hidden="true">·</span>
                <span>Breadcrumb directory trail</span>
                <span aria-hidden="true">·</span>
                <span>Signed private downloads</span>
              </div>
            </div>

            <div className="saas-surface-interactive bg-white border-t-4 border-indigo-500 rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="w-fit p-3 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  02. Private Account Isolation
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Every user owns a private storage namespace. Database policies prevent cross-user
                  reads or unauthorized mutations at the row and bucket level.
                </p>
              </div>
              <p className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-indigo-600">
                PostgreSQL Row Level Security
              </p>
            </div>

            <div className="saas-surface-interactive bg-white border-t-4 border-blue-500 rounded-2xl p-7">
              <div className="w-fit p-3 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <UploadCloud className="w-5 h-5" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">
                03. Quota-Aware Uploads
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Real-time quota meters verify available space before transfer, with category
                breakdowns across documents, media, spreadsheets, and archives.
              </p>
            </div>

            <div className="saas-surface-interactive bg-white border-t-4 border-violet-500 rounded-2xl p-7">
              <div className="w-fit p-3 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">
                04. Fast Metadata Filtering
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Locate recent files by extension, file type, or filename instantly without digging
                through nested subdirectories.
              </p>
            </div>

            <div className="saas-surface-interactive bg-white border-t-4 border-emerald-500 rounded-2xl p-7">
              <div className="w-fit p-3 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">
                05. Admin Governance Console
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Authorized administrators review user profiles, inspect storage utilization, manage
                files, and approve or reject plan upgrade requests.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Subscription Plans Preview */}
      <section className="bg-gradient-to-br from-indigo-50/70 via-slate-50 to-blue-50/70 border-y border-slate-200/80 py-18 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-indigo-700">Storage Plans</p>
              <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Clear capacity tiers for every stage.
              </h2>
            </div>
            <Button variant="secondary" onClick={() => onNavigate('pricing')}>
              Compare all plan limits
            </Button>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl p-7 flex flex-col justify-between transition-all duration-200 bg-white ${
                  plan.highlighted
                    ? 'border-t-4 border-indigo-600 ring-2 ring-indigo-500/80 bg-gradient-to-b from-indigo-50/50 via-white to-white shadow-xl shadow-indigo-900/15 hover:shadow-2xl'
                    : 'saas-surface-interactive border-t-4 border-blue-500'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                    <span className="font-mono tabular-nums text-sm font-semibold text-indigo-700">
                      {plan.storageLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{plan.tagline}</p>

                  <div className="mt-6 pb-6 border-b border-slate-200/80 flex items-baseline gap-1.5">
                    <span className="font-mono tabular-nums text-3xl font-bold text-slate-900">
                      ${plan.monthlyPriceUsd}
                    </span>
                    <span className="text-sm text-slate-500">/ month</span>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {plan.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  {plan.purchasable ? (
                    <Button
                      className="w-full"
                      variant="primary"
                      onClick={() => onSelectPlan(plan.id)}
                    >
                      Purchase Plan
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      variant="secondary"
                      onClick={() => onNavigate('signup')}
                    >
                      Start with Beginner
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="saas-dark-mesh text-white py-18 lg:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
              Ready to organize your files inside a dedicated cloud drive?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Create your private Aleesha Cloud workspace in seconds and manage documents, media,
              and folder hierarchies with full row-level isolation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button size="lg" onClick={() => onNavigate('signup')}>
              Get Started Free
            </Button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-5 py-2.5 rounded-xl text-sm font-medium border border-white/15 bg-white/[0.06] text-slate-100 hover:bg-white/12 transition-colors cursor-pointer"
            >
              Contact Sales
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
