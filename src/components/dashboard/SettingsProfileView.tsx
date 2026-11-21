import React, { useEffect, useState } from 'react';
import { ShieldCheck, KeyRound, LogOut } from 'lucide-react';
import { authService } from '../../services/authService';
import { UserProfile } from '../../types/cloud';
import { formatDate } from '../../utils/format';
import { Button } from '../ui/Button';

interface SettingsProfileViewProps {
  user: UserProfile;
  onUpdateProfile: (fullName: string, organization: string) => Promise<boolean>;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
  onLogout: () => void;
}

export const SettingsProfileView: React.FC<SettingsProfileViewProps> = ({
  user,
  onUpdateProfile,
  onNotify,
  onLogout,
}) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [organization, setOrganization] = useState(user.organization);
  const [saving, setSaving] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => {
    setFullName(user.fullName);
    setOrganization(user.organization);
  }, [user.fullName, user.organization]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      onNotify('error', 'Invalid name', 'Full name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    await onUpdateProfile(fullName.trim(), organization.trim());
    setSaving(false);
  };

  const handlePasswordReset = async () => {
    setResetLoading(true);
    const res = await authService.sendPasswordReset(user.email);
    setResetLoading(false);
    if (!res.ok) {
      onNotify('error', 'Password reset unavailable', res.error ?? 'Unable to send email.');
      return;
    }
    onNotify('success', 'Reset link sent', `Password recovery email sent to ${user.email}.`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Account Settings & Profile</h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage your user profile details, password recovery, and private workspace session.
        </p>
      </div>

      {/* User Profile Form */}
      <form
        onSubmit={handleSave}
        className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-6 space-y-5"
      >
        <h3 className="text-base font-semibold text-slate-900">User Profile</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-800">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label htmlFor="profile-org" className="block text-sm font-medium text-slate-800">
              Organization
            </label>
            <input
              id="profile-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Optional company or team"
              className="mt-1.5 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Email Address</p>
            <p className="mt-1 text-sm font-medium text-slate-900 truncate">{user.email}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Account Role</p>
            <p className="mt-1 text-sm font-medium text-slate-900 capitalize">{user.role}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Member Since</p>
            <p className="mt-1 text-sm font-mono tabular-nums text-slate-900">
              {formatDate(user.createdAt)}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <Button type="submit" loading={saving}>
            Save Profile Changes
          </Button>
        </div>
      </form>

      {/* Security & Session */}
      <div className="saas-surface bg-white border-t-4 border-blue-500 rounded-2xl p-6 space-y-5">
        <div className="flex items-start gap-3.5">
          <span className="p-3 rounded-full bg-indigo-100 text-indigo-600 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Private Account Isolation & Security
            </h3>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
              Your files and folders are strictly scoped to your authenticated user ID via Supabase
              Row Level Security. Other standard users can never list, view, or download your
              files.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="secondary"
            size="sm"
            loading={resetLoading}
            onClick={handlePasswordReset}
            icon={<KeyRound className="w-4 h-4" />}
          >
            Send Password Reset Email
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={onLogout}
            icon={<LogOut className="w-4 h-4" />}
          >
            Log Out
          </Button>
        </div>
      </div>
    </div>
  );
};
