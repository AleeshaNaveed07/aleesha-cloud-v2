import React from 'react';
import { ArrowRight, FolderOpen, UploadCloud, Download, Files, HardDrive, Layers } from 'lucide-react';
import { PLAN_MAP } from '../../constants/plans';
import { CloudFile, CloudFolder, DashboardSection, UserProfile } from '../../types/cloud';
import { categoryLabel, formatBytes, formatDate } from '../../utils/format';
import { Button } from '../ui/Button';
import { FileTypeIcon } from '../ui/FileTypeIcon';
import { StorageMeter } from '../ui/StorageMeter';

interface OverviewViewProps {
  user: UserProfile;
  files: CloudFile[];
  folders: CloudFolder[];
  onNavigateSection: (section: DashboardSection) => void;
  onOpenFolder: (folderId: string) => void;
  onDownloadFile: (file: CloudFile) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  user,
  files,
  folders,
  onNavigateSection,
  onOpenFolder,
  onDownloadFile,
}) => {
  const plan = PLAN_MAP[user.planId];
  const recentFiles = [...files]
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
    .slice(0, 5);

  const rootFolders = folders.filter((f) => f.parentId === null).slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user.fullName.split(' ')[0]}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Active plan: <span className="font-semibold text-indigo-700">{plan.name}</span> ·{' '}
            <span className="font-mono tabular-nums">{plan.storageLabel}</span> capacity
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigateSection('my-files')}
            icon={<ArrowRight className="w-4 h-4 text-indigo-600" />}
          >
            Open File Manager
          </Button>
          <Button
            size="sm"
            onClick={() => onNavigateSection('upload-files')}
            icon={<UploadCloud className="w-4 h-4" />}
          >
            Upload Files
          </Button>
        </div>
      </div>

      {/* 4-Column Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="saas-surface-interactive bg-white border-t-4 border-blue-500 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">Total Files</p>
            <span className="p-3 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <Files className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-slate-900">
            {files.length}
          </p>
        </div>
        <div className="saas-surface-interactive bg-white border-t-4 border-indigo-500 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">Folders</p>
            <span className="p-3 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <FolderOpen className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-slate-900">
            {folders.length}
          </p>
        </div>
        <div className="saas-surface-interactive bg-white border-t-4 border-violet-500 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">Storage Used</p>
            <span className="p-3 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center">
              <HardDrive className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-slate-900">
            {formatBytes(user.storageUsedBytes)}
          </p>
        </div>
        <div className="saas-surface-interactive bg-white border-t-4 border-emerald-500 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">Current Tier</p>
            <span className="p-3 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-indigo-700">{plan.name}</p>
        </div>
      </div>

      {/* Storage & Folders Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900">Storage Capacity</h3>
              <button
                type="button"
                onClick={() => onNavigateSection('storage-usage')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                View details
              </button>
            </div>
            <div className="mt-5">
              <StorageMeter
                usedBytes={user.storageUsedBytes}
                quotaBytes={user.storageQuotaBytes}
              />
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-600">Need 5 GB or 20 GB?</span>
            <Button size="sm" variant="primary" onClick={() => onNavigateSection('upgrade-plan')}>
              Upgrade Plan
            </Button>
          </div>
        </div>

        <div className="lg:col-span-7 saas-surface bg-white border-t-4 border-blue-500 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">Top-Level Folders</h3>
            <button
              type="button"
              onClick={() => onNavigateSection('my-folders')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              All folders
            </button>
          </div>

          {rootFolders.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No folders created yet.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {rootFolders.map((folder) => {
                const count = files.filter((f) => f.folderId === folder.id).length;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => onOpenFolder(folder.id)}
                    className="saas-surface-interactive bg-gradient-to-br from-white to-indigo-50/35 border-t-4 border-indigo-500 flex items-center gap-3 p-3.5 rounded-xl text-left cursor-pointer"
                  >
                    <span className="p-3 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <FolderOpen className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-900 truncate">
                        {folder.name}
                      </span>
                      <span className="block text-xs text-slate-500 font-mono tabular-nums">
                        {count} {count === 1 ? 'file' : 'files'} · Updated {formatDate(folder.updatedAt)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Files Table */}
      <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Recent Files</h3>
          <button
            type="button"
            onClick={() => onNavigateSection('recent-files')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            View all recent
          </button>
        </div>

        {recentFiles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No files uploaded yet. Click Upload Files to add your first document.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-6">File Name</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Size</th>
                  <th className="py-3.5 px-4">Uploaded</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentFiles.map((file) => (
                  <tr key={file.id} className="hover:bg-indigo-50/35 transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileTypeIcon category={file.category} size="sm" />
                        <span className="font-medium text-slate-900 truncate max-w-xs">
                          {file.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {categoryLabel(file.category)} · {file.extension}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                      {formatBytes(file.sizeBytes)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 font-mono tabular-nums">
                      {formatDate(file.uploadedAt)}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onDownloadFile(file)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
