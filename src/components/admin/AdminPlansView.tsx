import React, { useState } from 'react';
import { Edit3, Layers } from 'lucide-react';
import { SubscriptionPlan, UserProfile } from '../../types/cloud';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface AdminPlansViewProps {
  plans: SubscriptionPlan[];
  users: UserProfile[];
  onUpdatePlan: (planId: SubscriptionPlan['id'], updates: Partial<SubscriptionPlan>) => void;
}

export const AdminPlansView: React.FC<AdminPlansViewProps> = ({
  plans,
  users,
  onUpdatePlan,
}) => {
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);
  const [tagline, setTagline] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState(0);
  const [annualPrice, setAnnualPrice] = useState(0);

  const openEdit = (plan: SubscriptionPlan) => {
    setEditing(plan);
    setTagline(plan.tagline);
    setMonthlyPrice(plan.monthlyPriceUsd);
    setAnnualPrice(plan.annualPriceUsd);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    onUpdatePlan(editing.id, {
      tagline: tagline.trim() || editing.tagline,
      monthlyPriceUsd: Math.max(0, Number(monthlyPrice) || 0),
      annualPriceUsd: Math.max(0, Number(annualPrice) || 0),
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Plan Tiers</h2>
        <p className="mt-1 text-sm text-slate-600">
          Review active subscriber counts and configure Beginner, Silver, and Gold pricing details.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const subscribers = users.filter((u) => u.planId === plan.id).length;
          const borderAccent =
            plan.id === 'gold'
              ? 'border-violet-500'
              : plan.id === 'silver'
              ? 'border-indigo-500'
              : 'border-blue-500';
          const iconAccent =
            plan.id === 'gold'
              ? 'bg-violet-100 text-violet-600'
              : plan.id === 'silver'
              ? 'bg-indigo-100 text-indigo-600'
              : 'bg-blue-100 text-blue-600';

          return (
            <div
              key={plan.id}
              className={`saas-surface-interactive bg-white border-t-4 ${borderAccent} rounded-2xl p-6 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className={`p-3 rounded-full ${iconAccent} flex items-center justify-center`}>
                      <Layers className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                      <span className="font-mono tabular-nums text-xs font-semibold text-indigo-700">
                        {plan.storageLabel}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-600">{plan.tagline}</p>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Monthly Rate</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      ${plan.monthlyPriceUsd}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Annual Rate</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      ${plan.annualPriceUsd}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Max File Size</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {plan.maxFileSizeLabel}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Active Accounts</span>
                    <span className="font-mono tabular-nums font-semibold text-indigo-700">
                      {subscribers}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                className="mt-6 w-full"
                onClick={() => openEdit(plan)}
                icon={<Edit3 className="w-3.5 h-3.5" />}
              >
                Edit Plan Details
              </Button>
            </div>
          );
        })}
      </div>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.name ?? ''} Plan`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="plan-tagline" className="block text-sm font-medium text-slate-800">
              Plan Description
            </label>
            <input
              id="plan-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="plan-monthly" className="block text-sm font-medium text-slate-800">
                Monthly Price (USD)
              </label>
              <input
                id="plan-monthly"
                type="number"
                min={0}
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(Number(e.target.value))}
                className="mt-1.5 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="plan-annual" className="block text-sm font-medium text-slate-800">
                Annual Price (USD)
              </label>
              <input
                id="plan-annual"
                type="number"
                min={0}
                value={annualPrice}
                onChange={(e) => setAnnualPrice(Number(e.target.value))}
                className="mt-1.5 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Plan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
