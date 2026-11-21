import React from 'react';
import { formatBytes } from '../../utils/format';

interface StorageMeterProps {
  usedBytes: number;
  quotaBytes: number;
  compact?: boolean;
  tone?: 'light' | 'dark';
}

export const StorageMeter: React.FC<StorageMeterProps> = ({
  usedBytes,
  quotaBytes,
  compact = false,
  tone = 'light',
}) => {
  const safeQuota = Math.max(quotaBytes, 1);
  const ratio = Math.min(100, Math.round((usedBytes / safeQuota) * 100));

  let barColor = 'bg-gradient-to-r from-blue-600 to-indigo-500';
  let statusText = 'Healthy capacity';
  let statusColor = tone === 'dark' ? 'text-slate-400' : 'text-slate-600';

  if (ratio >= 95) {
    barColor = 'bg-gradient-to-r from-red-600 to-red-500';
    statusText = 'Storage nearly full';
    statusColor = tone === 'dark' ? 'text-red-400' : 'text-red-700';
  } else if (ratio >= 80) {
    barColor = 'bg-gradient-to-r from-amber-500 to-amber-400';
    statusText = 'Approaching limit';
    statusColor = tone === 'dark' ? 'text-amber-300' : 'text-amber-700';
  }

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span
          className={`font-mono tabular-nums font-medium ${
            tone === 'dark' ? 'text-slate-100' : 'text-slate-900'
          }`}
        >
          {formatBytes(usedBytes)}{' '}
          <span className={tone === 'dark' ? 'text-slate-500' : 'text-slate-400'}>
            / {formatBytes(quotaBytes)}
          </span>
        </span>
        <span className={`font-mono tabular-nums font-semibold ${statusColor}`}>{ratio}%</span>
      </div>
      <div
        className={`mt-2 h-2 w-full rounded-full overflow-hidden ${
          tone === 'dark' ? 'bg-slate-800' : 'bg-slate-200/80'
        }`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
          style={{ width: `${ratio}%` }}
          role="progressbar"
          aria-valuenow={ratio}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Storage usage ${ratio}%`}
        />
      </div>
      {!compact && (
        <p className={`mt-2 text-xs ${statusColor}`}>
          {statusText} · {formatBytes(Math.max(0, quotaBytes - usedBytes))} available
        </p>
      )}
    </div>
  );
};
