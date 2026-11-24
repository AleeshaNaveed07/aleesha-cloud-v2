import React from 'react';
import { Check, ArrowUpCircle } from 'lucide-react';
import { PLAN_MAP } from '../../constants/plans';
import { DashboardSection, UpgradeRequest, UserProfile } from '../../types/cloud';
import { formatDate } from '../../utils/format';
import { Button } from '../ui/Button';
import { StorageMeter } from '../ui/StorageMeter';

interface SubscriptionViewProps {
  user: UserProfile;
  requests: UpgradeRequest[];
  onNavigateSection: (section: DashboardSection) => void;
}

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  user,
  requests,
  onNavigateSection,
}) => {
  const plan = PLAN_MAP[user.planId];
  const userRequests = requests.filter((r) => r.userId === user.id);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">My Subscription</h2>
          <p className="mt-1 text-sm text-slate-600">
            Review your active storage tier, plan limits, and upgrade request history.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => onNavigateSection('upgrade-plan')}
          icon={<ArrowUpCircle className="w-4 h-4" />}
        >
          Upgrade Plan
        </Button>
      </div>

      <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-indigo-600">Active Plan</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
                {plan.name} · {plan.storageLabel}
              </h3>
            </div>
            <p className="font-mono tabular-nums text-lg font-bold text-slate-900">
              ${plan.monthlyPriceUsd}/mo
            </p>
          </div>
          <p className="text-sm text-slate-600">{plan.tagline}</p>

          <ul className="pt-2 space-y-2">
            {plan.capabilities.map((cap) => (
              <li key={cap} className="flex items-start gap-2 text-sm text-slate-700">
                <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-[#F4F6FB] border border-slate-200/70 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-3">Plan Quota Utilization</p>
            <StorageMeter usedBytes={user.storageUsedBytes} quotaBytes={user.storageQuotaBytes} />
          </div>
          <div className="mt-6 pt-4 border-t border-slate-200/80 text-xs text-slate-600 space-y-1">
            <p>Max upload size: {plan.maxFileSizeLabel}</p>
            <p>Account status: {user.status === 'active' ? 'Active' : 'Suspended'}</p>
          </div>
        </div>
      </div>

      {/* Upgrade Requests History */}
      <div className="saas-surface bg-white border-t-4 border-blue-500 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-900">Upgrade Request History</h3>
        </div>
        {userRequests.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No plan upgrade requests submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-6">Requested Tier</th>
                  <th className="py-3.5 px-4">Billing</th>
                  <th className="py-3.5 px-4">Receipt</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6">Review Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {userRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="py-3 px-6 font-medium text-slate-900">
                      {PLAN_MAP[req.requestedPlanId].name} ({PLAN_MAP[req.requestedPlanId].storageLabel})
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 capitalize">
                      {req.billingCycle}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {req.receiptUrl ? (
                        <a
                          href={req.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                        >
                          View Receipt
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 font-mono tabular-nums">
                      {formatDate(req.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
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
                          : 'Pending Review'}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-xs text-slate-600">
                      {req.reviewNote || req.note || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
