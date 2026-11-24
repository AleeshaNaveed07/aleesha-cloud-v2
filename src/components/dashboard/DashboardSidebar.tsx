import React from 'react';
import {
  LayoutDashboard,
  Files,
  FolderOpen,
  Clock,
  UploadCloud,
  HardDrive,
  CreditCard,
  ArrowUpCircle,
  Settings,
  LogOut,
  Globe,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { DashboardSection, UserProfile } from '../../types/cloud';
import { getInitials } from '../../utils/format';
import { AleeshaLogo } from '../ui/AleeshaLogo';
import { StorageMeter } from '../ui/StorageMeter';

interface DashboardSidebarProps {
  activeSection: DashboardSection;
  onSelectSection: (section: DashboardSection) => void;
  user: UserProfile;
  trashedCount?: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  onBackToPublic: () => void;
  onSwitchToAdmin?: () => void;
}

const DRIVE_ITEMS: { id: DashboardSection; label: string; Icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'my-files', label: 'My Files', Icon: Files },
  { id: 'my-folders', label: 'My Folders', Icon: FolderOpen },
  { id: 'recent-files', label: 'Recent Files', Icon: Clock },
  { id: 'upload-files', label: 'Upload Files', Icon: UploadCloud },
  { id: 'trash', label: 'Trash', Icon: Trash2 },
];

const ACCOUNT_ITEMS: { id: DashboardSection; label: string; Icon: React.ElementType }[] = [
  { id: 'storage-usage', label: 'Storage Usage', Icon: HardDrive },
  { id: 'my-subscription', label: 'My Subscription', Icon: CreditCard },
  { id: 'upgrade-plan', label: 'Upgrade Plan', Icon: ArrowUpCircle },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeSection,
  onSelectSection,
  user,
  trashedCount = 0,
  mobileOpen,
  onCloseMobile,
  onLogout,
  onBackToPublic,
  onSwitchToAdmin,
}) => {
  const handleSelect = (section: DashboardSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const renderNavItem = ({ id, label, Icon }: { id: DashboardSection; label: string; Icon: React.ElementType }) => {
    const active = activeSection === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => handleSelect(id)}
        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
          active
            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50'
            : 'text-slate-300 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}
          aria-hidden="true"
        />
        <span className="truncate">{label}</span>
        {id === 'trash' && trashedCount > 0 && (
          <span
            className={`ml-auto text-xs font-mono tabular-nums px-2 py-0.5 rounded-md ${
              active ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            {trashedCount}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#0f172a] text-white border-r border-slate-800 w-[268px]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
        >
          <AleeshaLogo tone="light" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Workspace navigation">
        <div className="space-y-1">
          <p className="px-3.5 pb-1 text-[11px] font-semibold text-slate-400">Cloud Drive</p>
          {DRIVE_ITEMS.map(renderNavItem)}
        </div>

        <div className="space-y-1 pt-3 border-t border-slate-800">
          <p className="px-3.5 pb-1 text-[11px] font-semibold text-slate-400">Storage & Account</p>
          {ACCOUNT_ITEMS.map(renderNavItem)}
        </div>

        <div className="pt-3 border-t border-slate-800 space-y-2">
          <button
            type="button"
            onClick={onBackToPublic}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>Landing Website</span>
          </button>

          {user.role === 'admin' && user.status === 'active' && onSwitchToAdmin && (
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onSwitchToAdmin();
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <Shield className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
              <span>Admin Console</span>
            </button>
          )}
        </div>
      </nav>

      {/* Storage Meter Card */}
      <div className="mx-3 mb-3 p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
        <div className="flex items-center justify-between text-xs gap-2">
          <span className="font-semibold text-white">Storage Quota</span>
          <button
            type="button"
            onClick={() => handleSelect('upgrade-plan')}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            Upgrade
          </button>
        </div>
        <StorageMeter
          usedBytes={user.storageUsedBytes}
          quotaBytes={user.storageQuotaBytes}
          compact
          tone="dark"
        />
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-slate-800">
        <div className="p-2 rounded-xl bg-slate-800/70 border border-slate-700/70 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelect('settings')}
            className="flex items-center gap-2.5 min-w-0 text-left hover:bg-slate-800 p-1 rounded-lg flex-1 transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0 shadow-sm">
              {getInitials(user.fullName)}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-white truncate">
                {user.fullName}
              </span>
              <span className="block text-[11px] text-slate-400 truncate">{user.email}</span>
            </span>
          </button>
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
