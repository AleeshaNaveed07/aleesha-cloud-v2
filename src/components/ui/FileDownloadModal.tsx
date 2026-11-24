import React from 'react';
import { Download, Lock, ShieldCheck } from 'lucide-react';
import { CloudFile } from '../../types/cloud';
import { categoryLabel, formatBytes, formatDateTime } from '../../utils/format';
import { Button } from './Button';
import { FileTypeIcon } from './FileTypeIcon';
import { Modal } from './Modal';

interface FileDownloadModalProps {
  file: CloudFile | null;
  downloading?: boolean;
  onClose: () => void;
  onConfirmDownload: (file: CloudFile) => void;
}

export const FileDownloadModal: React.FC<FileDownloadModalProps> = ({
  file,
  downloading = false,
  onClose,
  onConfirmDownload,
}) => {
  return (
    <Modal
      open={file !== null}
      onClose={() => {
        if (!downloading) onClose();
      }}
      title="File Preview & Secure Download"
      description="Inspect file details and verify encryption status before downloading."
    >
      {file && (
        <div className="space-y-5">
          {/* File Metadata Card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-4">
            <FileTypeIcon category={file.category} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3
                  className="text-sm font-semibold text-slate-900 truncate"
                  title={file.name}
                >
                  {file.name}
                </h3>
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 shrink-0"
                  title="AES-256 Encrypted"
                >
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>AES-256</span>
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                {categoryLabel(file.category)} · {file.extension} · {formatBytes(file.sizeBytes)}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Uploaded {formatDateTime(file.uploadedAt)}
              </p>
            </div>
          </div>

          {/* Encryption Assurance Note */}
          <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-3">
            <span className="p-2 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-emerald-900">AES-256 Encrypted Storage</p>
              <p className="mt-0.5 text-emerald-800">
                This file is securely encrypted at rest and in transit via Supabase.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button type="button" variant="ghost" disabled={downloading} onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              loading={downloading}
              disabled={downloading}
              onClick={() => onConfirmDownload(file)}
              icon={<Download className="w-4 h-4" />}
            >
              Download File
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};
