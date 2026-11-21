import React, { useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { CloudFile, UserProfile } from '../../types/cloud';
import { categoryLabel, formatBytes, formatDate } from '../../utils/format';
import { FileTypeIcon } from '../ui/FileTypeIcon';

interface AdminUserFilesViewProps {
  files: CloudFile[];
  users: UserProfile[];
  initialUserFilter?: string;
  onDeleteFile: (file: CloudFile) => void;
  onDownloadFile: (file: CloudFile) => void;
}

export const AdminUserFilesView: React.FC<AdminUserFilesViewProps> = ({
  files,
  users,
  initialUserFilter = 'all',
  onDeleteFile,
  onDownloadFile,
}) => {
  const [query, setQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState<string>(initialUserFilter);

  const filtered = files.filter((file) => {
    const q = query.trim().toLowerCase();
    const matchesOwner = ownerFilter === 'all' || file.userId === ownerFilter;
    const matchesQuery =
      !q ||
      file.name.toLowerCase().includes(q) ||
      (file.ownerName ?? '').toLowerCase().includes(q) ||
      (file.ownerEmail ?? '').toLowerCase().includes(q);
    return matchesOwner && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">All Files</h2>
          <p className="mt-1 text-sm text-slate-600">
            Audit, download, and moderate uploaded assets across all user workspaces.
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500">
          Showing {filtered.length} of {files.length} files
        </p>
      </div>

      <div className="saas-surface bg-white border-t-4 border-blue-500 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by file name, owner, or email..."
            className="w-full pl-10 pr-3.5 py-2 text-sm bg-[#F8FAFC] border border-slate-200/80 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>

        <select
          value={ownerFilter}
          onChange={(e) => setOwnerFilter(e.target.value)}
          aria-label="Filter by user"
          className="px-3.5 py-2 text-sm bg-white border border-slate-200/90 shadow-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
        >
          <option value="all">All Users ({files.length} files)</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.fullName} ({u.email})
            </option>
          ))}
        </select>
      </div>

      <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No files match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">File</th>
                  <th className="py-3.5 px-4">Owner</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Size</th>
                  <th className="py-3.5 px-4">Uploaded</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((file) => {
                  const owner = users.find((u) => u.id === file.userId);
                  return (
                    <tr key={file.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <FileTypeIcon category={file.category} size="sm" />
                          <span className="font-medium text-slate-900 truncate max-w-xs">
                            {file.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-xs font-medium text-slate-900">
                          {owner?.fullName ?? file.ownerName ?? 'Unknown'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {owner?.email ?? file.ownerEmail ?? '—'}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {categoryLabel(file.category)} · {file.extension}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                        {formatBytes(file.sizeBytes)}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-500">
                        {formatDate(file.uploadedAt)}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onDownloadFile(file)}
                            aria-label={`Download ${file.name}`}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteFile(file)}
                            aria-label={`Delete ${file.name}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
