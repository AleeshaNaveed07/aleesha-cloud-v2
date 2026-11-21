import React from 'react';
import { FolderTree, Search, Shield, ArrowUpRight, HardDriveDownload, Users } from 'lucide-react';
import { PublicPage } from '../../types/cloud';
import { Button } from '../ui/Button';

interface ServicesPageProps {
  onNavigate: (page: PublicPage) => void;
  onOpenDashboard: () => void;
}

const SERVICES = [
  {
    num: '01',
    title: 'Private Cloud File Manager',
    Icon: FolderTree,
    borderAccent: 'border-indigo-500',
    iconClasses: 'bg-indigo-100 text-indigo-600',
    numColor: 'text-indigo-600',
    summary:
      'Upload documents, spreadsheets, media, and archives into nested folders with clean breadcrumbs and inline renaming.',
    outcomes: [
      'Create unlimited nested folders and move files between directories',
      'Toggle between visual file cards and compact tabular list views',
      'Inspect exact file size, MIME category, and upload timestamp',
    ],
  },
  {
    num: '02',
    title: 'Instant File Search & Filtering',
    Icon: Search,
    borderAccent: 'border-blue-500',
    iconClasses: 'bg-blue-100 text-blue-600',
    numColor: 'text-blue-600',
    summary:
      'Find any asset in seconds using keyword search, file type filtering, and chronological recent-files tracking.',
    outcomes: [
      'Filter across Documents, Images, Spreadsheets, Video, Audio, and Archives',
      'Sort by upload date, file size, or alphabetical name',
      'Jump straight to parent folders from the Recent Files view',
    ],
  },
  {
    num: '03',
    title: 'Signed Downloads & Quota Guardrails',
    Icon: HardDriveDownload,
    borderAccent: 'border-violet-500',
    iconClasses: 'bg-violet-100 text-violet-600',
    numColor: 'text-violet-600',
    summary:
      'Every upload validates remaining storage against your active plan limit and generates secure, private download links.',
    outcomes: [
      'Pre-upload byte validation prevents failed partial transfers',
      'Real-time storage usage breakdown by category',
      'Private bucket paths isolated per authenticated user ID',
    ],
  },
  {
    num: '04',
    title: 'Tiered Subscription Scaling',
    Icon: ArrowUpRight,
    borderAccent: 'border-emerald-500',
    iconClasses: 'bg-emerald-100 text-emerald-600',
    numColor: 'text-emerald-600',
    summary:
      'Start free on Beginner (500 MB) and request Silver (5 GB) or Gold (20 GB) expansion whenever your library grows.',
    outcomes: [
      'Submit Silver or Gold upgrade requests directly inside the dashboard',
      'Track request status across Pending, Approved, and Rejected states',
      'Zero file disruption when moving to higher storage tiers',
    ],
  },
  {
    num: '05',
    title: 'Row-Level Tenant Security',
    Icon: Shield,
    borderAccent: 'border-indigo-500',
    iconClasses: 'bg-indigo-100 text-indigo-600',
    numColor: 'text-indigo-600',
    summary:
      'Authentication and authorization are enforced by Supabase Auth and PostgreSQL Row Level Security policies.',
    outcomes: [
      'Zero cross-user file visibility in database queries or storage buckets',
      'No service-role keys or admin credentials exposed in browser code',
      'Self-service password recovery and account profile controls',
    ],
  },
  {
    num: '06',
    title: 'Administrative Console & Governance',
    Icon: Users,
    borderAccent: 'border-blue-500',
    iconClasses: 'bg-blue-100 text-blue-600',
    numColor: 'text-blue-600',
    summary:
      'Authorized platform administrators oversee user accounts, storage usage, uploaded files, and subscription approvals.',
    outcomes: [
      'Approve or reject user upgrade requests with optional review notes',
      'Inspect per-user storage utilization and manage account status',
      'Review platform-wide capacity across Beginner, Silver, and Gold tiers',
    ],
  },
];

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate, onOpenDashboard }) => {
  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100">
      <section className="saas-hero-mesh border-b border-slate-200/80 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-700 tracking-tight">Platform Services</p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Purpose-built cloud storage tools from individual drive to admin governance.
            </h1>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={onOpenDashboard}>Open Workspace</Button>
            <Button variant="secondary" onClick={() => onNavigate('pricing')}>
              View Storage Plans
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((service) => {
            const Icon = service.Icon;
            return (
              <div
                key={service.num}
                className={`saas-surface-interactive bg-white border-t-4 ${service.borderAccent} rounded-2xl p-7 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className={`font-mono text-xs font-semibold ${service.numColor}`}>
                      {service.num}
                    </span>
                    <div
                      className={`p-3 rounded-full flex items-center justify-center ${service.iconClasses}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-slate-900">{service.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{service.summary}</p>
                </div>

                <ul className="mt-6 pt-5 border-t border-slate-100 space-y-2">
                  {service.outcomes.map((item) => (
                    <li key={item} className="text-xs text-slate-600 flex items-start gap-2">
                      <span className={`${service.numColor} font-bold`} aria-hidden="true">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
