import React from 'react';
import { FolderPlus, Menu, Search, Shield, Upload } from 'lucide-react';
import { DashboardSection, UserProfile } from '../../types/cloud';
import { Button } from '../ui/Button';

interface DashboardTopBarProps {
  activeSection: DashboardSection;
  user: UserProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileMenu: () => void;
  onNewFolder: () => void;
  onOpenUpload: () => void;
  onOpenAdmin?: () => void;
}

const SECTION_TITLES: Record<DashboardSection, string> = {
  overview: 'Overview',
  'my-files': 'My Files',
  'my-folders': 'My Folders',
  'recent-files': 'Recent Files',
  'upload-files': 'Upload Files',
  trash: 'Trash',
  'storage-usage': 'Storage Usage',
  'my-subscription': 'My Subscription',
  'upgrade-plan': 'Upgrade Plan',
  settings: 'Account Settings',
};

export const DashboardTopBar: React.FC<DashboardTopBarProps> = ({
  activeSection,
  user,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onNewFolder,
  onOpenUpload,
  onOpenAdmin,
}) => {
  const isAdmin = user.role === 'admin' && user.status === 'active';

  return (
    <header className="sticky top-0 z-30 h-16 saas-glass-header border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400">Workspace</span>
          <span className="hidden sm:inline text-slate-300">/</span>
          <h1 className="font-semibold text-slate-900 truncate">
            {SECTION_TITLES[activeSection]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-1 max-w-xl justify-end">
        <div className="relative flex-1 max-w-xs hidden sm:block">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search files..."
            aria-label="Search files"
            className="w-full pl-10 pr-3.5 py-2 text-sm bg-white shadow-xs ring-1 ring-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>

        {isAdmin && onOpenAdmin && (
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenAdmin}
            icon={<Shield className="w-4 h-4 text-white" />}
          >
            <span className="hidden sm:inline">Admin Console</span>
            <span className="sm:hidden">Admin</span>
          </Button>
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={onNewFolder}
          icon={<FolderPlus className="w-4 h-4 text-indigo-600" />}
          className="hidden md:inline-flex"
        >
          New Folder
        </Button>
        <Button size="sm" onClick={onOpenUpload} icon={<Upload className="w-4 h-4" />}>
          Upload
        </Button>
      </div>
    </header>
  );
};
