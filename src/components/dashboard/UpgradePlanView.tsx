import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../../constants/plans';
import { BillingCycle, PlanTierId, UserProfile } from '../../types/cloud';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface UpgradePlanViewProps {
  user: UserProfile;
  onSubmitUpgradeRequest: (
    planId: PlanTierId,
    cycle: BillingCycle,
    note: string
  ) => Promise<void>;
}

export const UpgradePlanView: React.FC<UpgradePlanViewProps> = ({
  user,
  onSubmitUpgradeRequest,
}) => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<PlanTierId | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setSubmitting(true);
    await onSubmitUpgradeRequest(selectedPlan, billingCycle, note.trim());
    setSubmitting(false);
    setSelectedPlan(null);
    setNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Upgrade Plan</h2>
          <p className="mt-1 text-sm text-slate-600">
            Select Silver (5 GB) or Gold (20 GB) to submit a plan purchase and quota upgrade
            request.
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg self-start"
          role="group"
          aria-label="Billing cycle"
        >
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              billingCycle === 'annual'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Annual (Save 17%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = user.planId === plan.id;
          const displayPrice =
            billingCycle === 'monthly'
              ? plan.monthlyPriceUsd
              : Math.round(plan.annualPriceUsd / 12);

          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 flex flex-col justify-between transition-all bg-white ${
                plan.highlighted
                  ? 'border-t-4 border-indigo-600 ring-2 ring-indigo-500/80 bg-gradient-to-b from-indigo-50/50 via-white to-white shadow-xl shadow-indigo-900/15'
                  : 'saas-surface-interactive border-t-4 border-blue-500'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                  <span className="font-mono tabular-nums text-sm font-semibold text-indigo-700">
                    {plan.storageLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{plan.tagline}</p>

                <div className="mt-5 pb-5 border-b border-slate-200 flex items-baseline gap-1">
                  <span className="font-mono tabular-nums text-3xl font-bold text-slate-900">
                    ${displayPrice}
                  </span>
                  <span className="text-xs text-slate-500">/ month</span>
                </div>

                <ul className="mt-5 space-y-2.5">
                  {plan.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2 text-xs text-slate-700">
                      <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                {isCurrent ? (
                  <Button variant="secondary" disabled className="w-full">
                    Current Plan
                  </Button>
                ) : plan.purchasable ? (
                  <Button
                    className="w-full"
                    variant="primary"
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    Purchase Plan
                  </Button>
                ) : (
                  <Button variant="secondary" disabled className="w-full">
                    Starter Tier
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={selectedPlan !== null}
        onClose={() => setSelectedPlan(null)}
        title="Confirm Plan Upgrade Request"
        description="Your request is queued for administrative approval and storage quota expansion."
      >
        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm">
            <p className="font-semibold text-slate-900">
              Selected Tier:{' '}
              {SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan)?.name} (
              {SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan)?.storageLabel})
            </p>
            <p className="mt-1 text-xs text-slate-600 capitalize">
              Billing Cadence: {billingCycle}
            </p>
          </div>

          <div>
            <label htmlFor="upgrade-note" className="block text-sm font-medium text-slate-800">
              Notes for Administrator (optional)
            </label>
            <textarea
              id="upgrade-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Briefly describe your expected storage volume or team need..."
              className="mt-1.5 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button type="button" variant="ghost" onClick={() => setSelectedPlan(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Purchase Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
