import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, Trash2, UploadCloud } from 'lucide-react';
import { PLAN_MAP } from '../../constants/plans';
import { CloudFile, CloudFolder, UserProfile } from '../../types/cloud';
import { formatBytes } from '../../utils/format';
import { Button } from '../ui/Button';
import { StorageMeter } from '../ui/StorageMeter';

export interface UploadBatchResult {
  uploaded: CloudFile[];
  failed: { fileName: string; error: string }[];
}

interface UploadFilesViewProps {
  user: UserProfile;
  folders: CloudFolder[];
  defaultFolderId: string | null;
  onExecuteUpload: (files: File[], targetFolderId: string | null) => Promise<UploadBatchResult>;
}

export const UploadFilesView: React.FC<UploadFilesViewProps> = ({
  user,
  folders,
  defaultFolderId,
  onExecuteUpload,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string>(defaultFolderId ?? '');
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [uploadedResults, setUploadedResults] = useState<CloudFile[]>([]);
  const [failedResults, setFailedResults] = useState<{ fileName: string; error: string }[]>([]);

  useEffect(() => {
    setSelectedFolderId(defaultFolderId ?? '');
  }, [defaultFolderId]);

  const plan = PLAN_MAP[user.planId];
  const remainingBytes = Math.max(0, user.storageQuotaBytes - user.storageUsedBytes);
  const queuedTotalBytes = queuedFiles.reduce((acc, f) => acc + f.size, 0);
  const exceedsQuota = queuedTotalBytes > remainingBytes;

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setValidationError('');
    setUploadedResults([]);
    setFailedResults([]);

    const accepted: File[] = [];
    for (const file of Array.from(incoming)) {
      if (file.size > plan.maxFileSizeBytes) {
        setValidationError(
          `"${file.name}" (${formatBytes(file.size)}) exceeds the ${plan.name} plan max single-file limit of ${plan.maxFileSizeLabel}.`
        );
        continue;
      }
      accepted.push(file);
    }

    setQueuedFiles((prev) => [...prev, ...accepted]);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (queuedFiles.length === 0 || exceedsQuota || uploading) return;
    setUploading(true);
    setValidationError('');
    setUploadedResults([]);
    setFailedResults([]);

    const result = await onExecuteUpload(queuedFiles, selectedFolderId || null);

    setUploading(false);
    setUploadedResults(result.uploaded);
    setFailedResults(result.failed);

    if (result.failed.length === 0) {
      setQueuedFiles([]);
    } else {
      const failedNames = new Set(result.failed.map((item) => item.fileName));
      setQueuedFiles((prev) => prev.filter((file) => failedNames.has(file.name)));
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Upload Files</h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a destination folder, queue files, and upload directly to your private cloud
            storage bucket.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 shrink-0">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>AES-256 Encrypted</span>
        </span>
      </div>

      <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <label htmlFor="upload-folder" className="block text-sm font-medium text-slate-800">
              Destination Folder
            </label>
            <select
              id="upload-folder"
              value={selectedFolderId}
              onChange={(e) => setSelectedFolderId(e.target.value)}
              disabled={uploading}
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-60"
            >
              <option value="">My Drive (Root)</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600 mb-1.5">
              Remaining Capacity ({plan.name} · Max {plan.maxFileSizeLabel})
            </p>
            <StorageMeter
              usedBytes={user.storageUsedBytes}
              quotaBytes={user.storageQuotaBytes}
              compact
            />
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!uploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!uploading) addFiles(e.dataTransfer.files);
          }}
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200 ${
            isDragging
              ? 'border-indigo-600 bg-indigo-50/70 shadow-inner'
              : 'border-slate-300/80 bg-[#F8FAFC] hover:border-indigo-400 hover:bg-indigo-50/25'
          }`}
        >
          <div className="w-fit p-3.5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-xs">
            <UploadCloud className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Drag and drop files here, or browse from your device
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Supports documents, images, spreadsheets, video, audio, and compressed archives.
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>AES-256 Encrypted at rest and in transit</span>
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-5"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            Choose Files
          </Button>
        </div>

        {validationError && (
          <div
            className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {uploadedResults.length > 0 && (
          <div
            className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5"
            role="status"
          >
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Uploaded {uploadedResults.length}{' '}
                {uploadedResults.length === 1 ? 'file' : 'files'} to Supabase Storage
              </span>
            </div>
            <ul className="pl-6 space-y-0.5 text-emerald-800 font-mono text-[11px]">
              {uploadedResults.map((item) => (
                <li key={item.id} className="truncate">
                  {item.name} ({formatBytes(item.sizeBytes)}) → {item.storagePath}
                </li>
              ))}
            </ul>
          </div>
        )}

        {failedResults.length > 0 && (
          <div
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 space-y-1.5"
            role="alert"
          >
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>
                {failedResults.length} {failedResults.length === 1 ? 'file' : 'files'} failed to
                upload
              </span>
            </div>
            <ul className="pl-6 space-y-1 text-red-700">
              {failedResults.map((item, idx) => (
                <li key={`${item.fileName}-${idx}`}>
                  <span className="font-medium">{item.fileName}:</span> {item.error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {queuedFiles.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">
                Upload Queue ({queuedFiles.length} {queuedFiles.length === 1 ? 'file' : 'files'})
              </span>
              <span
                className={`font-mono tabular-nums font-medium ${
                  exceedsQuota ? 'text-red-600' : 'text-slate-600'
                }`}
              >
                Total: {formatBytes(queuedTotalBytes)} / {formatBytes(remainingBytes)} free
              </span>
            </div>

            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
              {queuedFiles.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">{file.name}</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {formatBytes(file.size)} · {file.type || 'application/octet-stream'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() =>
                      setQueuedFiles((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label={`Remove ${file.name} from queue`}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {exceedsQuota && (
              <p className="text-xs text-red-600 font-medium" role="alert">
                Selected files exceed your remaining storage quota. Remove items or upgrade your
                plan.
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <Button variant="ghost" disabled={uploading} onClick={() => setQueuedFiles([])}>
                Clear Queue
              </Button>
              <Button
                onClick={handleUpload}
                loading={uploading}
                disabled={exceedsQuota}
                icon={<UploadCloud className="w-4 h-4" />}
              >
                {uploading ? 'Uploading...' : 'Start Upload'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
