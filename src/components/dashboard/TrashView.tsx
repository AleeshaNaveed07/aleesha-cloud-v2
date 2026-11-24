import React, { useMemo } from 'react';
import { AlertTriangle, ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { CloudFile, CloudFolder } from '../../types/cloud';
import { categoryLabel, formatBytes, formatDateTime } from '../../utils/format';
import { Button } from '../ui/Button';
import { FileTypeIcon } from '../ui/FileTypeIcon';

interface TrashViewProps {
  files: CloudFile[];
  folders: CloudFolder[];
  searchQuery?: string;
  busyFileId?: string | null;
  emptyingTrash?: boolean;
  onRestoreFile: (file: CloudFile) => void;
  onPermanentDeleteFile: (file: CloudFile) => void;
  onEmptyTrash: () => void;
  onBackToFiles: () => void;
}

export const TrashView: React.FC<TrashViewProps> = ({
  files,
  folders,
  searchQuery = '',
  busyFileId = null,
  emptyingTrash = false,
  onRestoreFile,
  onPermanentDeleteFile,
  onEmptyTrash,
  onBackToFiles,
}) => {
  const sortedTrashedFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...files]
      .filter((f) => !q || f.name.toLowerCase().includes(q))
      .sort((a, b) => {
        const aTime = new Date(a.deletedAt ?? a.updatedAt).getTime();
        const bTime = new Date(b.deletedAt ?? b.updatedAt).getTime();
        return bTime - aTime;
      });
  }, [files, searchQuery]);

  const totalTrashBytes = useMemo(
    () => files.reduce((sum, f) => sum + f.sizeBytes, 0),
    [files]
  );

  const getFolderName = (folderId: string | null) => {
    if (!folderId) return 'My Drive (Root)';
    return folders.find((folder) => folder.id === folderId)?.name ?? 'My Drive (Root)';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Trash</h2>
          <p className="mt-1 text-sm text-slate-600">
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {files.length} {files.length === 1 ? 'file' : 'files'}
            </span>{' '}
            currently in Trash ({' '}
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {formatBytes(totalTrashBytes)}
            </span>
            ). Restore files anytime or delete them forever to reclaim storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={onBackToFiles}
            icon={<ArrowLeft className="w-4 h-4" />}
          >
            Back to My Files
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={files.length === 0 || emptyingTrash}
            loading={emptyingTrash}
            onClick={onEmptyTrash}
            icon={<Trash2 className="w-4 h-4" />}
          >
            Empty Trash
          </Button>
        </div>
      </div>

      {/* Storage Quota Notice */}
      <div className="saas-surface bg-white border-t-4 border-amber-500 rounded-2xl p-4 sm:p-5 flex items-start gap-4">
        <span className="p-3 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </span>
        <div className="text-sm text-slate-700 leading-relaxed">
          <p className="font-semibold text-slate-900">
            Trashed files still count toward your storage quota
          </p>
          <p className="mt-0.5 text-slate-600">
            Soft-deleted files remain stored safely in Supabase Storage so they can be restored
            without data loss. Click <span className="font-medium text-slate-800">Delete Forever</span>{' '}
            or <span className="font-medium text-slate-800">Empty Trash</span> to permanently erase
            files and free up space.
          </p>
        </div>
      </div>

      {/* Trashed Files Table or Empty State */}
      {files.length === 0 ? (
        <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-12 text-center">
          <div className="mx-auto w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <Trash2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">Your Trash is empty</h3>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            When you delete files from My Files or Recent Files, they move here first so you can
            restore them if needed.
          </p>
          <div className="mt-5">
            <Button size="sm" onClick={onBackToFiles}>
              Return to My Files
            </Button>
          </div>
        </div>
      ) : sortedTrashedFiles.length === 0 ? (
        <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-10 text-center text-sm text-slate-500">
          No trashed files match &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">File Name</th>
                  <th className="py-3.5 px-4">Original Folder</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Size</th>
                  <th className="py-3.5 px-4">Deleted</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedTrashedFiles.map((file) => {
                  const isBusy = busyFileId === file.id || emptyingTrash;
                  return (
                    <tr key={file.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <FileTypeIcon category={file.category} size="sm" />
                          <span
                            className="font-medium text-slate-900 truncate max-w-xs"
                            title={file.name}
                          >
                            {file.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {getFolderName(file.folderId)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {categoryLabel(file.category)} · {file.extension}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                        {formatBytes(file.sizeBytes)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 font-mono tabular-nums">
                        {formatDateTime(file.deletedAt ?? file.updatedAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            loading={busyFileId === file.id}
                            onClick={() => onRestoreFile(file)}
                            icon={<RotateCcw className="w-3.5 h-3.5 text-indigo-600" />}
                          >
                            Restore
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => onPermanentDeleteFile(file)}
                            icon={<Trash2 className="w-3.5 h-3.5" />}
                          >
                            Delete Forever
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
