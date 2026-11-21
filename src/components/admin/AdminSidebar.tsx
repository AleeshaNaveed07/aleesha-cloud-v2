import React from 'react';
import {
  Activity,
  Users,
  Files,
  ArrowUpRight,
  Layers,
  LogOut,
  Globe,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AdminSection, UserProfile } from '../../types/cloud';
import { getInitials } from '../../utils/format';
import { AleeshaLogo } from '../ui/AleeshaLogo';

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  adminUser: UserProfile;
  pendingCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  onBackToPublic: () => void;
}

const ADMIN_NAV: { id: AdminSection; label: string; Icon: React.ElementType }[] = [
  { id: 'admin-overview', label: 'Overview', Icon: Activity },
  { id: 'admin-users', label: 'Manage Users', Icon: Users },
  { id: 'admin-files', label: 'All Files', Icon: Files },
  { id: 'admin-requests', label: 'Upgrade Requests', Icon: ArrowUpRight },
  { id: 'admin-plans', label: 'Plan Tiers', Icon: Layers },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeSection,
  onSelectSection,
  adminUser,
  pendingCount,
  mobileOpen,
  onCloseMobile,
  onLogout,
  onBackToPublic,
}) => {
  const handleSelect = (section: AdminSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#0f172a] text-white border-r border-slate-800 w-[268px]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('admin-overview')}
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
        >
          <AleeshaLogo tone="light" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close admin sidebar"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
          <span className="p-2 rounded-full bg-indigo-500/20 text-indigo-300 shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white tracking-tight">Admin Console</p>
            <p className="text-[11px] text-slate-400 truncate">Platform Governance</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Admin navigation">
        <p className="px-3.5 pb-1 text-[11px] font-semibold text-slate-400">Management</p>
        {ADMIN_NAV.map(({ id, label, Icon }) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelect(id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </span>
              {id === 'admin-requests' && pendingCount > 0 && (
                <span
                  className={`font-mono tabular-nums text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                    active ? 'bg-white/20 text-white' : 'bg-indigo-500/30 text-indigo-200'
                  }`}
                >
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-800 space-y-1">
          <button
            type="button"
            onClick={onBackToPublic}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>Landing Website</span>
          </button>
        </div>
      </nav>

      <div className="p-3.5 border-t border-slate-800">
        <div className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0 shadow-sm">
              {getInitials(adminUser.fullName)}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{adminUser.fullName}</p>
              <p className="text-[11px] text-slate-400 truncate">{adminUser.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
            className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
