import React from 'react';
import { Edit3, Folder, FolderPlus, Trash2 } from 'lucide-react';
import { CloudFile, CloudFolder } from '../../types/cloud';
import { formatBytes, formatDate } from '../../utils/format';
import { Button } from '../ui/Button';

interface MyFoldersViewProps {
  folders: CloudFolder[];
  files: CloudFile[];
  onOpenFolder: (folderId: string) => void;
  onCreateFolder: () => void;
  onRenameFolder: (folder: CloudFolder) => void;
  onDeleteFolder: (folder: CloudFolder) => void;
}

export const MyFoldersView: React.FC<MyFoldersViewProps> = ({
  folders,
  files,
  onOpenFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">My Folders</h2>
          <p className="mt-1 text-sm text-slate-600">
            Organize your files into private directories and nested subfolders.
          </p>
        </div>
        <Button size="sm" onClick={onCreateFolder} icon={<FolderPlus className="w-4 h-4" />}>
          Create Folder
        </Button>
      </div>

      {folders.length === 0 ? (
        <div className="saas-surface rounded-2xl p-12 text-center">
          <p className="text-sm font-semibold text-slate-900">No folders created yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Create your first folder to group related documents, spreadsheets, or media.
          </p>
          <Button className="mt-5" size="sm" onClick={onCreateFolder}>
            Create First Folder
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {folders.map((folder) => {
            const folderFiles = files.filter((f) => f.folderId === folder.id);
            const totalSize = folderFiles.reduce((acc, f) => acc + f.sizeBytes, 0);
            const parentFolder = folder.parentId
              ? folders.find((p) => p.id === folder.parentId)
              : null;

            return (
              <div
                key={folder.id}
                className="saas-surface-interactive bg-white border-t-4 border-indigo-500 rounded-2xl p-5 flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => onOpenFolder(folder.id)}
                  className="text-left flex items-start gap-3.5 cursor-pointer"
                >
                  <span className="p-3 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <Folder className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base font-semibold text-slate-900 truncate">
                      {folder.name}
                    </span>
                    <span className="block mt-0.5 text-xs text-slate-500">
                      {parentFolder ? `Inside ${parentFolder.name}` : 'Root Drive'}
                    </span>
                    <span className="block mt-2 text-xs text-slate-600 font-mono tabular-nums">
                      {folderFiles.length} {folderFiles.length === 1 ? 'file' : 'files'} ·{' '}
                      {formatBytes(totalSize)}
                    </span>
                  </span>
                </button>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    Updated {formatDate(folder.updatedAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onRenameFolder(folder)}
                      aria-label={`Rename ${folder.name}`}
                      className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteFolder(folder)}
                      aria-label={`Delete ${folder.name}`}
                      className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
