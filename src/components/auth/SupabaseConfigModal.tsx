import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  getSupabaseConfig,
  resetCustomSupabaseConfig,
  saveCustomSupabaseConfig,
  validateSupabaseCredentials,
  verifySupabaseConnection,
} from '../../lib/supabase';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface SupabaseConfigModalProps {
  open: boolean;
  onClose: () => void;
  onApplied: (message: string) => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  open,
  onClose,
  onApplied,
}) => {
  const [url, setUrl] = useState('');
  const [publicKey, setPublicKey] = useState('');
  const [source, setSource] = useState<'env' | 'custom' | 'none'>('none');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [verifiedInfo, setVerifiedInfo] = useState('');

  useEffect(() => {
    if (!open) return;
    const current = getSupabaseConfig();
    setUrl(current.url);
    setPublicKey(current.publicKey);
    setSource(current.source);
    setError('');
    setVerifiedInfo('');
  }, [open]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setVerifiedInfo('');

    const validation = validateSupabaseCredentials(url, publicKey);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid Supabase credentials.');
      return;
    }

    setSaving(true);
    const liveCheck = await verifySupabaseConnection(
      validation.cleanUrl,
      validation.cleanKey
    );
    setSaving(false);

    if (!liveCheck.ok) {
      setError(liveCheck.error ?? 'Unable to verify Supabase connection.');
      return;
    }

    saveCustomSupabaseConfig(validation.cleanUrl, validation.cleanKey);
    setSource('custom');
    setVerifiedInfo('Connected and verified against Supabase Auth.');
    onApplied('Supabase connection credentials saved and verified.');
    onClose();
  };

  const handleResetToEnv = () => {
    resetCustomSupabaseConfig();
    const current = getSupabaseConfig();
    setUrl(current.url);
    setPublicKey(current.publicKey);
    setSource(current.source);
    setError('');
    setVerifiedInfo(
      current.source === 'env'
        ? 'Reverted to environment variables.'
        : 'Cleared saved browser credentials.'
    );
    onApplied(
      current.source === 'env'
        ? 'Reverted to environment variables.'
        : 'Cleared saved browser credentials.'
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Supabase Connection Settings"
      description="Enter or update your Supabase Project URL and public Publishable / Anon Key."
    >
      <form onSubmit={handleSave} className="space-y-4" noValidate>
        <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between gap-2">
          <span>
            Active source:{' '}
            <strong className="font-semibold text-slate-900">
              {source === 'env'
                ? 'Environment Variables (.env)'
                : source === 'custom'
                ? 'Saved Browser Configuration'
                : 'Not Connected'}
            </strong>
          </span>
          {source === 'custom' && (
            <button
              type="button"
              onClick={handleResetToEnv}
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div>
          <label htmlFor="supabase-url-input" className="block text-sm font-medium text-slate-800">
            Supabase Project URL
          </label>
          <input
            id="supabase-url-input"
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://your-project-ref.supabase.co"
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Found in Supabase Dashboard → Project Settings → Data API (VITE_SUPABASE_URL).
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="supabase-key-input" className="block text-sm font-medium text-slate-800">
              Publishable / Anon Public Key
            </label>
            {publicKey && (
              <button
                type="button"
                onClick={() => setPublicKey('')}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Clear key
              </button>
            )}
          </div>
          <textarea
            id="supabase-key-input"
            rows={3}
            required
            value={publicKey}
            onChange={(e) => setPublicKey(e.target.value)}
            placeholder="sb_publishable_... or eyJhbGciOi..."
            className="mt-1.5 w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <div className="mt-1.5 flex items-start gap-1.5 text-[11px] text-slate-600">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
            <span>
              Public client key only (VITE_SUPABASE_ANON_KEY). Never paste a secret or service_role
              key here.
            </span>
          </div>
        </div>

        {error && (
          <div
            className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {verifiedInfo && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{verifiedInfo}</span>
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Save & Apply
          </Button>
        </div>
      </form>
    </Modal>
  );
};
