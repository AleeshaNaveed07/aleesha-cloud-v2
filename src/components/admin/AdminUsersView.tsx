import React, { useState } from 'react';
import { Ban, CheckCircle2, Eye, Search, UserCheck, UserX } from 'lucide-react';
import { PlanTierId, UserProfile } from '../../types/cloud';
import { formatBytes, formatDate, getInitials } from '../../utils/format';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { StorageMeter } from '../ui/StorageMeter';

interface AdminUsersViewProps {
  users: UserProfile[];
  busyUserId?: string | null;
  onToggleAccountStatus: (userId: string) => void;
  onChangeUserPlan: (userId: string, planId: PlanTierId) => void;
  onInspectUserFiles: (userId: string) => void;
}

export const AdminUsersView: React.FC<AdminUsersViewProps> = ({
  users,
  busyUserId = null,
  onToggleAccountStatus,
  onChangeUserPlan,
  onInspectUserFiles,
}) => {
  const [query, setQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | PlanTierId>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.organization.toLowerCase().includes(q);
    const matchesPlan = planFilter === 'all' || u.planId === planFilter;
    return matchesSearch && matchesPlan;
  });

  const activeProfile = selectedUser
    ? users.find((u) => u.id === selectedUser.id) ?? selectedUser
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Manage Users</h2>
          <p className="mt-1 text-sm text-slate-600">
            Review registered accounts, change subscription plans directly, or suspend and
            reactivate user access.
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500">
          Showing {filtered.length} of {users.length} accounts
        </p>
      </div>

      {/* Filters */}
      <div className="saas-surface bg-white border-t-4 border-blue-500 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or organization..."
            className="w-full pl-10 pr-3.5 py-2 text-sm bg-[#F8FAFC] border border-slate-200/80 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          {(['all', 'beginner', 'silver', 'gold'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setPlanFilter(tier)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg capitalize transition-all cursor-pointer whitespace-nowrap ${
                planFilter === tier
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Users Data Grid */}
      <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-5">User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Plan</th>
                <th className="py-3.5 px-4">Storage Usage</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-5 text-center text-sm text-slate-500">
                    No registered users match the current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const isBusy = busyUserId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold flex items-center justify-center shrink-0">
                            {getInitials(u.fullName)}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{u.fullName}</p>
                            <p className="text-xs text-slate-500 truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-700 capitalize">
                        {u.role}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Change plan for ${u.fullName}`}
                          value={u.planId}
                          disabled={isBusy}
                          onChange={(e) => onChangeUserPlan(u.id, e.target.value as PlanTierId)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-200/90 shadow-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:opacity-50 cursor-pointer"
                        >
                          <option value="beginner">Beginner (500 MB)</option>
                          <option value="silver">Silver (5 GB)</option>
                          <option value="gold">Gold (20 GB)</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700">
                        {formatBytes(u.storageUsedBytes)} / {formatBytes(u.storageQuotaBytes)}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            u.status === 'active' ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {u.status === 'active' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{u.status === 'active' ? 'Active' : 'Suspended'}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={u.status === 'active' ? 'secondary' : 'primary'}
                            disabled={isBusy}
                            onClick={() => onToggleAccountStatus(u.id)}
                            icon={
                              u.status === 'active' ? (
                                <UserX className="w-3.5 h-3.5 text-red-600" />
                              ) : (
                                <UserCheck className="w-3.5 h-3.5" />
                              )
                            }
                            className={
                              u.status === 'active'
                                ? 'hover:border-red-300 hover:bg-red-50 hover:text-red-700'
                                : ''
                            }
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedUser(u)}
                            icon={<Eye className="w-3.5 h-3.5" />}
                          >
                            Details
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Profile Detail Modal */}
      <Modal
        open={activeProfile !== null}
        onClose={() => setSelectedUser(null)}
        title="User Account Profile"
        description={activeProfile?.email}
      >
        {activeProfile && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Full Name</p>
                <p className="font-semibold text-slate-900 mt-0.5">{activeProfile.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Organization</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {activeProfile.organization || 'Personal'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Joined</p>
                <p className="font-mono tabular-nums text-slate-900 mt-0.5">
                  {formatDate(activeProfile.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Files / Folders</p>
                <p className="font-mono tabular-nums text-slate-900 mt-0.5">
                  {activeProfile.filesCount} files · {activeProfile.foldersCount} folders
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <p className="text-xs font-semibold text-slate-700 mb-2">Storage Usage</p>
              <StorageMeter
                usedBytes={activeProfile.storageUsedBytes}
                quotaBytes={activeProfile.storageQuotaBytes}
              />
            </div>

            <div>
              <label htmlFor="admin-user-plan" className="block text-xs font-semibold text-slate-700">
                Assign Subscription Plan
              </label>
              <select
                id="admin-user-plan"
                value={activeProfile.planId}
                onChange={(e) => onChangeUserPlan(activeProfile.id, e.target.value as PlanTierId)}
                className="mt-1.5 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="beginner">Beginner (500 MB)</option>
                <option value="silver">Silver (5 GB)</option>
                <option value="gold">Gold (20 GB)</option>
              </select>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const id = activeProfile.id;
                  setSelectedUser(null);
                  onInspectUserFiles(id);
                }}
              >
                View User Files
              </Button>
              <Button
                variant={activeProfile.status === 'active' ? 'danger' : 'primary'}
                size="sm"
                onClick={() => onToggleAccountStatus(activeProfile.id)}
              >
                {activeProfile.status === 'active' ? 'Suspend Account' : 'Activate Account'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
