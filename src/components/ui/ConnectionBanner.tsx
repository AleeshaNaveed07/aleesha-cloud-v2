import React, { useState } from 'react';
import { Check, Copy, Database, RefreshCw, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { getSupabaseConfig, isSupabaseReady } from '../../lib/supabase';

interface ConnectionBannerProps {
  context?: 'user' | 'admin' | 'auth';
  profileTableMissing?: boolean;
  profileError?: string;
  onOpenConfig?: () => void;
  onRetryCheck?: () => void;
}

const PROFILES_RLS_FIX_SQL = `grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.folders, public.files, public.upgrade_requests to authenticated;
grant select on public.subscription_plans to anon, authenticated;

alter table public.profiles enable row level security;

drop policy if exists "Users view own profile or admin views all" on public.profiles;
create policy "Users view own profile or admin views all" on public.profiles
  for select to authenticated
  using (auth.uid() = id or public.is_admin());`;

export const ConnectionBanner: React.FC<ConnectionBannerProps> = ({
  context = 'user',
  profileTableMissing = false,
  profileError = '',
  onOpenConfig,
  onRetryCheck,
}) => {
  const [copiedSql, setCopiedSql] = useState(false);
  const configured = isSupabaseReady();
  const config = getSupabaseConfig();

  if (configured && !profileTableMissing && !profileError) return null;

  const isPermissionError = /permission denied/i.test(profileError);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(PROFILES_RLS_FIX_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setCopiedSql(false);
    }
  };

  if (configured && (profileTableMissing || profileError)) {
    const sourceLabel =
      config.source === 'custom' ? 'Saved Browser Config' : 'Environment (.env)';

    return (
      <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-3.5 bg-amber-50/90 backdrop-blur-sm border border-amber-200/90 rounded-xl text-xs text-amber-950 shadow-sm">
        <div className="flex items-start gap-2.5 flex-1 min-w-[240px]">
          <Database className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="leading-relaxed space-y-1">
            {profileTableMissing ? (
              <p>
                Supabase Authentication is connected via <strong>{sourceLabel}</strong>, but{' '}
                <code className="font-mono">public.profiles</code> was not found in this project.
                Run <code className="font-mono">supabase/schema.sql</code> in your Supabase SQL
                Editor, then click <strong>Re-check Database</strong>.
              </p>
            ) : isPermissionError ? (
              <p>
                Supabase Authentication is connected via <strong>{sourceLabel}</strong>, but
                PostgreSQL returned <span className="font-mono font-semibold">{profileError}</span>.
                Grant table access and apply the <code className="font-mono">auth.uid() = id</code>{' '}
                RLS policy in your Supabase SQL Editor, then click <strong>Re-check Database</strong>.
              </p>
            ) : (
              <p>
                Supabase Authentication is connected via <strong>{sourceLabel}</strong>, but reading
                your profile returned: <span className="font-mono">{profileError}</span>
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(isPermissionError || profileTableMissing) && (
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-900 text-white font-medium hover:bg-amber-800 transition-colors cursor-pointer"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSql ? 'SQL Copied' : 'Copy Fix SQL'}</span>
            </button>
          )}
          {onRetryCheck && (
            <button
              type="button"
              onClick={onRetryCheck}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 font-medium text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Re-check Database</span>
            </button>
          )}
          {onOpenConfig && (
            <button
              type="button"
              onClick={onOpenConfig}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 font-medium text-amber-900 underline hover:no-underline cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Update Credentials</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const copyByContext: Record<NonNullable<ConnectionBannerProps['context']>, string> = {
    auth: 'Supabase is not connected yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, or enter your Project URL and Publishable Key below.',
    user: 'Supabase is not connected yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect.',
    admin:
      'Supabase is not connected yet. Admin privileges are enforced server-side via Supabase Row Level Security.',
  };

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-3 bg-slate-50/90 backdrop-blur-sm border border-slate-200 rounded-xl text-xs text-slate-700">
      <div className="flex items-start gap-2.5 flex-1 min-w-[200px]">
        {context === 'admin' ? (
          <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <Database className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <p className="leading-relaxed">{copyByContext[context]}</p>
      </div>
      {onOpenConfig && (
        <button
          type="button"
          onClick={onOpenConfig}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 font-medium text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Enter / Update Credentials</span>
        </button>
      )}
    </div>
  );
};
