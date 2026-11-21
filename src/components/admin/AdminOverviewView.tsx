import React from 'react';
import { ArrowRight, Files, HardDrive, ShieldAlert, Users } from 'lucide-react';
import { PLAN_MAP } from '../../constants/plans';
import {
  AdminSection,
  CloudFile,
  SubscriptionPlan,
  UpgradeRequest,
  UserProfile,
} from '../../types/cloud';
import { formatBytes, formatDate } from '../../utils/format';
import { Button } from '../ui/Button';

interface AdminOverviewViewProps {
  users: UserProfile[];
  files: CloudFile[];
  requests: UpgradeRequest[];
  plans: SubscriptionPlan[];
  onSelectSection: (section: AdminSection) => void;
}

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({
  users,
  files,
  requests,
  plans,
  onSelectSection,
}) => {
  const totalStorageUsed = users.reduce((acc, u) => acc + u.storageUsedBytes, 0);
  const totalStorageAllocated = users.reduce((acc, u) => acc + u.storageQuotaBytes, 0);
  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const activeUsersCount = users.filter((u) => u.status === 'active').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Platform Overview</h2>
          <p className="mt-1 text-sm text-slate-600">
            Monitor total accounts, storage utilization, platform files, and upgrade approvals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => onSelectSection('admin-users')}>
            Manage Users
          </Button>
          <Button
            size="sm"
            onClick={() => onSelectSection('admin-requests')}
            icon={<ArrowRight className="w-4 h-4" />}
          >
            Review Requests ({pendingRequests.length})
          </Button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="saas-surface-interactive bg-white border-t-4 border-blue-500 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">Registered Accounts</p>
            <span className="p-3 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-slate-900">
            {users.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {activeUsersCount} active accounts
          </p>
        </div>

        <div className="saas-surface-interactive bg-white border-t-4 border-indigo-500 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">Total Storage Used</p>
            <span className="p-3 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <HardDrive className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-slate-900">
            {formatBytes(totalStorageUsed)}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            of {formatBytes(totalStorageAllocated)} allocated
          </p>
        </div>

        <div className="saas-surface-interactive bg-white border-t-4 border-violet-500 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">All Platform Files</p>
            <span className="p-3 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center">
              <Files className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-slate-900">
            {files.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Stored in user-files bucket</p>
        </div>

        <div className="saas-surface-interactive bg-white border-t-4 border-emerald-500 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">Pending Upgrades</p>
            <span className="p-3 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-indigo-700">
            {pendingRequests.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Awaiting review</p>
        </div>
      </div>

      {/* Plan Distribution & Recent Upgrade Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Plan Distribution</h3>
            <button
              type="button"
              onClick={() => onSelectSection('admin-plans')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Configure plans
            </button>
          </div>
          <div className="mt-6 space-y-5">
            {plans.map((plan) => {
              const tierUsers = users.filter((u) => u.planId === plan.id);
              const pct = users.length > 0 ? Math.round((tierUsers.length / users.length) * 100) : 0;
              return (
                <div key={plan.id} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {plan.name} · {plan.storageLabel}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {tierUsers.length} accounts · {pct}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 saas-surface bg-white border-t-4 border-blue-500 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Recent Upgrade Requests</h3>
            <button
              type="button"
              onClick={() => onSelectSection('admin-requests')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Open queue
            </button>
          </div>

          {requests.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No plan upgrade requests submitted yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-5">User</th>
                    <th className="py-3.5 px-4">Transition</th>
                    <th className="py-3.5 px-4">Requested</th>
                    <th className="py-3.5 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {requests.slice(0, 5).map((req) => (
                    <tr key={req.id} className="hover:bg-indigo-50/35 transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-slate-900">{req.userName}</p>
                        <p className="text-xs text-slate-500">{req.userEmail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {PLAN_MAP[req.currentPlanId].name} →{' '}
                        <span className="font-semibold text-indigo-700">
                          {PLAN_MAP[req.requestedPlanId].name}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-500">
                        {formatDate(req.createdAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right text-xs font-semibold">
                        <span
                          className={
                            req.status === 'approved'
                              ? 'text-emerald-700'
                              : req.status === 'rejected'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }
                        >
                          {req.status === 'approved'
                            ? 'Approved'
                            : req.status === 'rejected'
                            ? 'Rejected'
                            : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
