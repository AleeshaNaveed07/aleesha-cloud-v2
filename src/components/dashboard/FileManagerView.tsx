import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Download,
  Edit3,
  Folder,
  FolderInput,
  FolderPlus,
  LayoutGrid,
  List,
  Lock,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { CloudFile, CloudFolder, FileCategory } from '../../types/cloud';
import { categoryLabel, formatBytes, formatDate } from '../../utils/format';
import { Button } from '../ui/Button';
import { FileTypeIcon } from '../ui/FileTypeIcon';

interface FileManagerViewProps {
  files: CloudFile[];
  folders: CloudFolder[];
  currentFolderId: string | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolderModal: () => void;
  onUploadModal: () => void;
  onRenameFile: (file: CloudFile) => void;
  onRenameFolder: (folder: CloudFolder) => void;
  onMoveFile: (file: CloudFile) => void;
  onDeleteFile: (file: CloudFile) => void;
  onDeleteFolder: (folder: CloudFolder) => void;
  onDownloadFile: (file: CloudFile) => void;
}

const CATEGORY_FILTERS: { id: 'all' | FileCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'document', label: 'Documents' },
  { id: 'image', label: 'Images' },
  { id: 'spreadsheet', label: 'Spreadsheets' },
  { id: 'video', label: 'Video' },
  { id: 'archive', label: 'Archives' },
];

export const FileManagerView: React.FC<FileManagerViewProps> = ({
  files,
  folders,
  currentFolderId,
  searchQuery,
  onSearchChange,
  onSelectFolder,
  onCreateFolderModal,
  onUploadModal,
  onRenameFile,
  onRenameFolder,
  onMoveFile,
  onDeleteFile,
  onDeleteFolder,
  onDownloadFile,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FileCategory>('all');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'size'>('date');

  // Build folder breadcrumb chain
  const breadcrumbs = useMemo(() => {
    const chain: CloudFolder[] = [];
    let pointerId = currentFolderId;
    const guard = new Set<string>();
    while (pointerId && !guard.has(pointerId)) {
      guard.add(pointerId);
      const found = folders.find((f) => f.id === pointerId);
      if (!found) break;
      chain.unshift(found);
      pointerId = found.parentId;
    }
    return chain;
  }, [currentFolderId, folders]);

  const visibleFolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return folders.filter((f) => {
      if (q) return f.name.toLowerCase().includes(q);
      return f.parentId === currentFolderId;
    });
  }, [folders, currentFolderId, searchQuery]);

  const visibleFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = files.filter((file) => {
      const matchesFolder = q ? true : file.folderId === currentFolderId;
      const matchesQuery = !q || file.name.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'all' || file.category === categoryFilter;
      return matchesFolder && matchesQuery && matchesCat;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'size') return b.sizeBytes - a.sizeBytes;
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });
  }, [files, currentFolderId, searchQuery, categoryFilter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <nav aria-label="Folder breadcrumbs" className="flex items-center flex-wrap gap-1.5 text-sm">
          <button
            type="button"
            onClick={() => onSelectFolder(null)}
            className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
              currentFolderId === null
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            My Drive
          </button>
          {breadcrumbs.map((crumb) => (
            <React.Fragment key={crumb.id}>
              <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onSelectFolder(crumb.id)}
                className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                  crumb.id === currentFolderId
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {crumb.name}
              </button>
            </React.Fragment>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>AES-256 Encrypted</span>
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={onCreateFolderModal}
            icon={<FolderPlus className="w-4 h-4" />}
          >
            New Folder
          </Button>
          <Button size="sm" onClick={onUploadModal} icon={<Upload className="w-4 h-4" />}>
            Upload Files
          </Button>
        </div>
      </div>

      {/* Filter & View Bar */}
      <div className="saas-surface rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative sm:hidden flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search files..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'name' | 'size')}
            aria-label="Sort files"
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="date">Sort: Upload Date</option>
            <option value="name">Sort: File Name</option>
            <option value="size">Sort: File Size</option>
          </select>

          <div
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200"
            role="group"
            aria-label="View layout"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Folders Section */}
      {visibleFolders.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-slate-500 mb-3">
            Folders ({visibleFolders.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleFolders.map((folder) => {
              const itemCount = files.filter((f) => f.folderId === folder.id).length;
              return (
                <div
                  key={folder.id}
                  className="group saas-surface-interactive bg-white border-t-4 border-indigo-500 rounded-2xl p-4 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectFolder(folder.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <span className="p-2.5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <Folder className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-900 truncate">
                        {folder.name}
                      </span>
                      <span className="block text-xs text-slate-500 font-mono tabular-nums">
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      </span>
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRenameFolder(folder)}
                      title="Rename folder"
                      aria-label={`Rename folder ${folder.name}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteFolder(folder)}
                      title="Delete folder"
                      aria-label={`Delete folder ${folder.name}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Files Section */}
      <div>
        <h2 className="text-xs font-semibold text-slate-500 mb-3">
          Files ({visibleFiles.length})
        </h2>

        {visibleFiles.length === 0 ? (
          <div className="saas-surface rounded-2xl p-12 text-center">
            <p className="text-sm font-semibold text-slate-900">No files match this view</p>
            <p className="mt-1 text-xs text-slate-500">
              {searchQuery
                ? 'Try clearing your search query or switching category filters.'
                : 'Upload files into this folder or create a subfolder to organize your assets.'}
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              {searchQuery && (
                <Button variant="secondary" size="sm" onClick={() => onSearchChange('')}>
                  Clear Search
                </Button>
              )}
              <Button size="sm" onClick={onUploadModal} icon={<Upload className="w-4 h-4" />}>
                Upload Files
              </Button>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {visibleFiles.map((file) => (
              <div
                key={file.id}
                className="saas-surface-interactive bg-white border-t-4 border-blue-500 rounded-2xl p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <FileTypeIcon category={file.category} size="lg" />
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-500">
                      <Lock className="w-3 h-3 text-emerald-600" aria-label="AES-256 Encrypted" />
                      <span>{file.extension}</span>
                    </span>
                  </div>
                  <h3
                    className="mt-3.5 text-sm font-semibold text-slate-900 truncate"
                    title={file.name}
                  >
                    {file.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                    {formatBytes(file.sizeBytes)} · {formatDate(file.uploadedAt)}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => onDownloadFile(file)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-blue-600 hover:bg-blue-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onRenameFile(file)}
                      title="Rename file"
                      aria-label={`Rename ${file.name}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveFile(file)}
                      title="Move to folder"
                      aria-label={`Move ${file.name}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      <FolderInput className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteFile(file)}
                      title="Delete file"
                      aria-label={`Delete ${file.name}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="saas-surface rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-5">File Name</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4 text-right">Size</th>
                    <th className="py-3.5 px-4">Upload Date</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {visibleFiles.map((file) => (
                    <tr key={file.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-3.5 px-5">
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
                        {categoryLabel(file.category)} · {file.extension}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                        {formatBytes(file.sizeBytes)}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 font-mono tabular-nums">
                        {formatDate(file.uploadedAt)}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onDownloadFile(file)}
                            title="Download"
                            aria-label={`Download ${file.name}`}
                            className="p-1.5 rounded-md text-blue-600 hover:bg-blue-50 cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRenameFile(file)}
                            title="Rename"
                            aria-label={`Rename ${file.name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveFile(file)}
                            title="Move to folder"
                            aria-label={`Move ${file.name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
                          >
                            <FolderInput className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteFile(file)}
                            title="Delete"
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
          </div>
        )}
      </div>
    </div>
  );
};
