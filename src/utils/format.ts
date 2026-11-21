import { FileCategory } from '../types/cloud';

export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(i === 0 ? 0 : dm)} ${sizes[i]}`;
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function getExtensionFromName(fileName: string): string {
  const parts = fileName.split('.');
  if (parts.length < 2) return 'FILE';
  return parts[parts.length - 1].toUpperCase().slice(0, 6);
}

export function categorizeFile(fileName: string, mimeType = ''): FileCategory {
  const ext = getExtensionFromName(fileName).toLowerCase();
  const mime = mimeType.toLowerCase();

  if (
    mime.startsWith('image/') ||
    ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif', 'avif'].includes(ext)
  ) {
    return 'image';
  }
  if (
    mime.includes('spreadsheet') ||
    mime.includes('csv') ||
    ['xlsx', 'xls', 'csv', 'ods', 'numbers'].includes(ext)
  ) {
    return 'spreadsheet';
  }
  if (
    mime.startsWith('video/') ||
    ['mp4', 'mov', 'webm', 'avi', 'mkv'].includes(ext)
  ) {
    return 'video';
  }
  if (
    mime.startsWith('audio/') ||
    ['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(ext)
  ) {
    return 'audio';
  }
  if (
    mime.includes('zip') ||
    mime.includes('compressed') ||
    ['zip', 'tar', 'gz', 'rar', '7z'].includes(ext)
  ) {
    return 'archive';
  }
  if (
    mime.includes('pdf') ||
    mime.includes('word') ||
    mime.includes('text') ||
    ['pdf', 'doc', 'docx', 'txt', 'md', 'rtf', 'ppt', 'pptx'].includes(ext)
  ) {
    return 'document';
  }
  return 'other';
}

export function categoryLabel(category: FileCategory): string {
  switch (category) {
    case 'document':
      return 'Document';
    case 'image':
      return 'Image';
    case 'spreadsheet':
      return 'Spreadsheet';
    case 'archive':
      return 'Archive';
    case 'video':
      return 'Video';
    case 'audio':
      return 'Audio';
    default:
      return 'File';
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'AC';
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
