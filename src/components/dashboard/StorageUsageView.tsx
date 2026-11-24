import React from 'react';
import { PLAN_MAP } from '../../constants/plans';
import { CloudFile, DashboardSection, FileCategory, UserProfile } from '../../types/cloud';
import { categoryLabel, formatBytes } from '../../utils/format';
import { Button } from '../ui/Button';
import { FileTypeIcon } from '../ui/FileTypeIcon';
import { StorageMeter } from '../ui/StorageMeter';

interface StorageUsageViewProps {
  user: UserProfile;
  files: CloudFile[];
  onNavigateSection: (section: DashboardSection) => void;
}

const CATEGORIES: FileCategory[] = [
  'document',
  'image',
  'spreadsheet',
  'video',
  'archive',
  'audio',
  'other',
];

export const StorageUsageView: React.FC<StorageUsageViewProps> = ({
  user,
  files,
  onNavigateSection,
}) => {
  const plan = PLAN_MAP[user.planId];
  const trashedFiles = files.filter((f) => Boolean(f.deletedAt));
  const trashedBytes = trashedFiles.reduce((sum, f) => sum + f.sizeBytes, 0);

  const breakdown = CATEGORIES.map((cat) => {
    const items = files.filter((f) => f.category === cat);
    const bytes = items.reduce((sum, f) => sum + f.sizeBytes, 0);
    return { category: cat, count: items.length, bytes };
  }).filter((row) => row.count > 0 || row.category === 'document');

  const largestFiles = [...files].sort((a, b) => b.sizeBytes - a.sizeBytes).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Storage Usage</h2>
          <p className="mt-1 text-sm text-slate-600">
            Byte-level breakdown across your {plan.name} ({plan.storageLabel}) allocation.
          </p>
        </div>
        <Button size="sm" onClick={() => onNavigateSection('upgrade-plan')}>
          Expand Capacity
        </Button>
      </div>

      <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Total Allocation</h3>
        <StorageMeter usedBytes={user.storageUsedBytes} quotaBytes={user.storageQuotaBytes} />
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            {trashedFiles.length > 0 ? (
              <>
                Includes{' '}
                <span className="font-mono tabular-nums font-semibold text-slate-800">
                  {formatBytes(trashedBytes)}
                </span>{' '}
                across {trashedFiles.length}{' '}
                {trashedFiles.length === 1 ? 'file' : 'files'} in Trash. Permanently delete items
                in Trash to reclaim quota.
              </>
            ) : (
              'Files moved to Trash continue counting toward your storage quota until permanently deleted.'
            )}
          </span>
          {trashedFiles.length > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigateSection('trash')}
              className="shrink-0"
            >
              Open Trash
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 saas-surface bg-white border-t-4 border-blue-500 rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900">Usage by File Category</h3>
          <div className="mt-5 space-y-4">
            {breakdown.map((row) => {
              const pct =
                user.storageQuotaBytes > 0
                  ? Math.min(100, Math.round((row.bytes / user.storageQuotaBytes) * 100))
                  : 0;
              return (
                <div key={row.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">
                      {categoryLabel(row.category)} ({row.count})
                    </span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {formatBytes(row.bytes)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                      style={{ width: `${Math.max(row.bytes > 0 ? 2 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 saas-surface bg-white border-t-4 border-violet-500 rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900">Largest Files</h3>
          {largestFiles.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No files uploaded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {largestFiles.map((file) => (
                <div key={file.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileTypeIcon category={file.category} size="sm" />
                    <span className="text-sm font-medium text-slate-900 truncate">
                      {file.name}
                    </span>
                    {file.deletedAt && (
                      <span className="text-[11px] font-medium text-amber-700 shrink-0">
                        (In Trash)
                      </span>
                    )}
                  </div>
                  <span className="font-mono tabular-nums text-xs font-medium text-slate-700 shrink-0">
                    {formatBytes(file.sizeBytes)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
