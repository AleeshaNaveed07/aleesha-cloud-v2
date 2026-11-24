import React, { useState } from 'react';
import { Check, ExternalLink, Image as ImageIcon, Maximize2, X } from 'lucide-react';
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
  const [receiptPreviewReq, setReceiptPreviewReq] = useState<UpgradeRequest | null>(null);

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
            Verify uploaded payment receipts and approve or reject Silver (5 GB) and Gold (20 GB)
            upgrade requests.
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
                  <th className="py-3.5 px-4">Receipt</th>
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
                    <td className="py-3.5 px-4">
                      {req.receiptUrl ? (
                        <button
                          type="button"
                          onClick={() => setReceiptPreviewReq(req)}
                          className="group inline-flex items-center gap-2 p-1 pr-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/40 transition-colors cursor-pointer"
                          title="Click to view full-size receipt"
                        >
                          <img
                            src={req.receiptUrl}
                            alt={`Payment receipt from ${req.userName}`}
                            className="w-9 h-9 rounded object-cover border border-slate-200 bg-white shrink-0"
                          />
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 group-hover:text-indigo-800">
                            <Maximize2 className="w-3 h-3" />
                            <span>View</span>
                          </span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>No receipt</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs truncate" title={req.reviewNote || req.note || ''}>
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
                              setReviewNote('Payment verified. Quota expanded and plan activated.');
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

      {/* Full-Size Receipt Preview Lightbox Modal */}
      <Modal
        open={receiptPreviewReq !== null}
        onClose={() => setReceiptPreviewReq(null)}
        title="Payment Receipt Verification"
        description={
          receiptPreviewReq
            ? `${receiptPreviewReq.userName} (${receiptPreviewReq.userEmail}) · ${
                PLAN_MAP[receiptPreviewReq.requestedPlanId].name
              } (${receiptPreviewReq.billingCycle})`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {receiptPreviewReq && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-slate-500">Requested Plan:</span>{' '}
                <span className="font-semibold text-slate-900">
                  {PLAN_MAP[receiptPreviewReq.currentPlanId].name} →{' '}
                  {PLAN_MAP[receiptPreviewReq.requestedPlanId].name} (
                  {PLAN_MAP[receiptPreviewReq.requestedPlanId].storageLabel})
                </span>
              </div>
              {receiptPreviewReq.note && (
                <div className="text-slate-600">
                  <span className="text-slate-500">Note:</span> {receiptPreviewReq.note}
                </div>
              )}
            </div>

            {receiptPreviewReq.receiptUrl && (
              <div className="rounded-xl border border-slate-200 bg-slate-950/5 p-2 flex items-center justify-center max-h-[65vh] overflow-auto">
                <img
                  src={receiptPreviewReq.receiptUrl}
                  alt={`Full-size payment receipt from ${receiptPreviewReq.userName}`}
                  className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-sm"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              {receiptPreviewReq.receiptUrl ? (
                <a
                  href={receiptPreviewReq.receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Original Image in New Tab</span>
                </a>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                {receiptPreviewReq.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const target = receiptPreviewReq;
                        setReceiptPreviewReq(null);
                        setReviewTarget({ req: target, decision: 'rejected' });
                        setReviewNote('');
                      }}
                      icon={<X className="w-3.5 h-3.5" />}
                    >
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        const target = receiptPreviewReq;
                        setReceiptPreviewReq(null);
                        setReviewTarget({ req: target, decision: 'approved' });
                        setReviewNote('Payment verified. Quota expanded and plan activated.');
                      }}
                      icon={<Check className="w-3.5 h-3.5" />}
                    >
                      Approve Upgrade
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setReceiptPreviewReq(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Approve / Reject Decision Modal */}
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
          {reviewTarget?.req.receiptUrl && (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={reviewTarget.req.receiptUrl}
                  alt="Payment receipt thumbnail"
                  className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">Uploaded Payment Receipt</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {reviewTarget.req.note || 'Manual transfer receipt attached'}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => {
                  const target = reviewTarget.req;
                  setReviewTarget(null);
                  setReceiptPreviewReq(target);
                }}
              >
                Inspect
              </Button>
            </div>
          )}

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
