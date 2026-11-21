import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { PLAN_MAP } from '../../constants/plans';
import { UpgradeRequest, UpgradeRequestStatus } from '../../types/cloud';
import { formatDateTime } from '../../utils/format';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface AdminUpgradeRequestsViewProps {
  requests: UpgradeRequest[];
  onDecideRequest: (requestId: string, decision: 'approved' | 'rejected', reviewNote: string) => void;
}

export const AdminUpgradeRequestsView: React.FC<AdminUpgradeRequestsViewProps> = ({
  requests,
  onDecideRequest,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | UpgradeRequestStatus>('pending');
  const [reviewTarget, setReviewTarget] = useState<{
    req: UpgradeRequest;
    decision: 'approved' | 'rejected';
  } | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  const filtered = requests.filter((r) => statusFilter === 'all' || r.status === statusFilter);

  const handleConfirmDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    onDecideRequest(reviewTarget.req.id, reviewTarget.decision, reviewNote.trim());
    setReviewTarget(null);
    setReviewNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Upgrade Requests</h2>
          <p className="mt-1 text-sm text-slate-600">
            Approve or reject Silver (5 GB) and Gold (20 GB) upgrade requests submitted by users.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-xl self-start">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No {statusFilter === 'all' ? '' : statusFilter} upgrade requests found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Requested Change</th>
                  <th className="py-3.5 px-4">Billing</th>
                  <th className="py-3.5 px-4">Note</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-5 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{req.userName}</p>
                      <p className="text-xs text-slate-500">{req.userEmail}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      {PLAN_MAP[req.currentPlanId].name} →{' '}
                      <span className="font-semibold text-indigo-700">
                        {PLAN_MAP[req.requestedPlanId].name} (
                        {PLAN_MAP[req.requestedPlanId].storageLabel})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 capitalize">
                      {req.billingCycle}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs truncate">
                      {req.reviewNote || req.note || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-500">
                      {formatDateTime(req.createdAt)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {req.status === 'pending' ? (
                        <div className="inline-flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => {
                              setReviewTarget({ req, decision: 'approved' });
                              setReviewNote('Quota expanded and plan activated.');
                            }}
                            icon={<Check className="w-3.5 h-3.5" />}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setReviewTarget({ req, decision: 'rejected' });
                              setReviewNote('');
                            }}
                            icon={<X className="w-3.5 h-3.5" />}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span
                          className={`text-xs font-semibold ${
                            req.status === 'approved' ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {req.status === 'approved' ? 'Approved' : 'Rejected'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={reviewTarget !== null}
        onClose={() => setReviewTarget(null)}
        title={
          reviewTarget?.decision === 'approved'
            ? 'Approve Plan Upgrade'
            : 'Reject Plan Upgrade'
        }
        description={
          reviewTarget
            ? `${reviewTarget.req.userName} (${PLAN_MAP[reviewTarget.req.requestedPlanId].name})`
            : undefined
        }
      >
        <form onSubmit={handleConfirmDecision} className="space-y-4">
          <div>
            <label htmlFor="admin-review-note" className="block text-sm font-medium text-slate-800">
              Review Note
            </label>
            <textarea
              id="admin-review-note"
              rows={3}
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="Optional note shown to the user..."
              className="mt-1.5 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="ghost" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={reviewTarget?.decision === 'approved' ? 'primary' : 'danger'}
            >
              {reviewTarget?.decision === 'approved' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
