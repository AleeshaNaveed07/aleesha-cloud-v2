import React from 'react';
import { Download, Edit3, FolderInput, Lock, Trash2 } from 'lucide-react';
import { CloudFile, CloudFolder } from '../../types/cloud';
import { categoryLabel, formatBytes, formatDateTime } from '../../utils/format';
import { FileTypeIcon } from '../ui/FileTypeIcon';

interface RecentFilesViewProps {
  files: CloudFile[];
  folders: CloudFolder[];
  searchQuery: string;
  onDownloadFile: (file: CloudFile) => void;
  onRenameFile: (file: CloudFile) => void;
  onMoveFile: (file: CloudFile) => void;
  onDeleteFile: (file: CloudFile) => void;
}

export const RecentFilesView: React.FC<RecentFilesViewProps> = ({
  files,
  folders,
  searchQuery,
  onDownloadFile,
  onRenameFile,
  onMoveFile,
  onDeleteFile,
}) => {
  const q = searchQuery.trim().toLowerCase();
  const sorted = [...files]
    .filter((f) => !q || f.name.toLowerCase().includes(q))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

  const folderName = (folderId: string | null) => {
    if (!folderId) return 'My Drive';
    return folders.find((f) => f.id === folderId)?.name ?? 'My Drive';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Recent Files</h2>
          <p className="mt-1 text-sm text-slate-600">
            Files ordered chronologically by upload timestamp across all folders.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 shrink-0">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>AES-256 Encrypted</span>
        </span>
      </div>

      <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl overflow-hidden">
        {sorted.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No recent files match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">File Name</th>
                  <th className="py-3.5 px-4">Folder</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Size</th>
                  <th className="py-3.5 px-4">Uploaded</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sorted.map((file) => (
                  <tr key={file.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <FileTypeIcon category={file.category} size="sm" />
                        <span className="font-medium text-slate-900 truncate max-w-xs">
                          {file.name}
                        </span>
                        <Lock
                          className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                          aria-label="AES-256 Encrypted"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {folderName(file.folderId)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {categoryLabel(file.category)} · {file.extension}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                      {formatBytes(file.sizeBytes)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 font-mono tabular-nums">
                      {formatDateTime(file.uploadedAt)}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onDownloadFile(file)}
                          aria-label={`Download ${file.name}`}
                          className="p-1.5 rounded-md text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRenameFile(file)}
                          aria-label={`Rename ${file.name}`}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveFile(file)}
                          aria-label={`Move ${file.name}`}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          <FolderInput className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteFile(file)}
                          aria-label={`Delete ${file.name}`}
                          className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
