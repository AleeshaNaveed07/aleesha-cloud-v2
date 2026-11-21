import React from 'react';
import {
  FileText,
  Image as ImageIcon,
  FileSpreadsheet,
  Archive,
  Film,
  Music,
  File,
} from 'lucide-react';
import { FileCategory } from '../../types/cloud';

interface FileTypeIconProps {
  category: FileCategory;
  size?: 'sm' | 'md' | 'lg';
}

export const FileTypeIcon: React.FC<FileTypeIconProps> = ({ category, size = 'md' }) => {
  const dims =
    size === 'sm' ? 'w-8 h-8 rounded-md' : size === 'lg' ? 'w-11 h-11 rounded-lg' : 'w-9 h-9 rounded-lg';
  const iconDims = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  const config: Record<FileCategory, { bg: string; fg: string; Icon: React.ElementType }> = {
    document: { bg: 'bg-blue-50 text-blue-700 border-blue-100', fg: '', Icon: FileText },
    image: { bg: 'bg-sky-50 text-sky-700 border-sky-100', fg: '', Icon: ImageIcon },
    spreadsheet: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-100', fg: '', Icon: FileSpreadsheet },
    archive: { bg: 'bg-amber-50 text-amber-700 border-amber-100', fg: '', Icon: Archive },
    video: { bg: 'bg-indigo-50 text-indigo-700 border-indigo-100', fg: '', Icon: Film },
    audio: { bg: 'bg-slate-100 text-slate-700 border-slate-200', fg: '', Icon: Music },
    other: { bg: 'bg-slate-100 text-slate-600 border-slate-200', fg: '', Icon: File },
  };

  const { bg, Icon } = config[category] ?? config.other;

  return (
    <span
      className={`inline-flex items-center justify-center border shrink-0 ${dims} ${bg}`}
      aria-hidden="true"
    >
      <Icon className={iconDims} />
    </span>
  );
};
