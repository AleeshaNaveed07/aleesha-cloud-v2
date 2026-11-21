import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../../constants/plans';
import { BillingCycle, PlanTierId, PublicPage } from '../../types/cloud';
import { Button } from '../ui/Button';

interface PricingPageProps {
  onNavigate: (page: PublicPage) => void;
  onPurchasePlan: (planId: PlanTierId, cycle: BillingCycle) => void;
}

const COMPARISON_ROWS = [
  {
    feature: 'Storage Capacity',
    beginner: '500 MB',
    silver: '5 GB',
    gold: '20 GB',
  },
  {
    feature: 'Maximum Single File Size',
    beginner: '25 MB',
    silver: '250 MB',
    gold: '2 GB',
  },
  {
    feature: 'Folder Creation & File Moving',
    beginner: 'Standard folders',
    silver: 'Nested hierarchy',
    gold: 'Unlimited depth',
  },
  {
    feature: 'File Search & Category Filters',
    beginner: 'Included',
    silver: 'Included',
    gold: 'Included',
  },
  {
    feature: 'Storage Usage Analytics',
    beginner: 'Basic meter',
    silver: 'Category breakdown',
    gold: 'Full breakdown + alerts',
  },
  {
    feature: 'Support & Plan Governance',
    beginner: 'Standard email',
    silver: 'Priority queue',
    gold: 'Dedicated priority SLA',
  },
];

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate, onPurchasePlan }) => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100">
      <section className="saas-hero-mesh border-b border-slate-200/80 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-700 tracking-tight">Subscription Plans</p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Predictable storage plans that scale with your files.
            </h1>
            <p className="mt-3 text-base text-slate-600">
              Begin with 500 MB on the Beginner tier and request Silver (5 GB) or Gold (20 GB)
              capacity whenever your workspace expands.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-200/80 rounded-xl self-start"
            role="group"
            aria-label="Billing cycle"
          >
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                billingCycle === 'monthly'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                billingCycle === 'annual'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Annual (Save 17%)
            </button>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const displayPrice =
                billingCycle === 'monthly'
                  ? plan.monthlyPriceUsd
                  : Math.round(plan.annualPriceUsd / 12);

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-7 flex flex-col justify-between transition-all bg-white ${
                    plan.highlighted
                      ? 'border-t-4 border-indigo-600 ring-2 ring-indigo-500/80 bg-gradient-to-b from-indigo-50/50 via-white to-white shadow-xl shadow-indigo-900/15'
                      : 'saas-surface-interactive border-t-4 border-blue-500'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
                      <span className="font-mono tabular-nums text-sm font-semibold text-indigo-700">
                        {plan.storageLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">{plan.tagline}</p>

                    <div className="mt-6 pb-6 border-b border-slate-200">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono tabular-nums text-4xl font-bold text-slate-900">
                          ${displayPrice}
                        </span>
                        <span className="text-sm text-slate-500">/ month</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {plan.monthlyPriceUsd === 0
                          ? 'Free forever · No credit card required'
                          : billingCycle === 'annual'
                          ? `Billed $${plan.annualPriceUsd} annually`
                          : 'Billed monthly · Cancel anytime'}
                      </p>
                    </div>

                    <ul className="mt-6 space-y-3">
                      {plan.capabilities.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    {plan.purchasable ? (
                      <Button
                        className="w-full"
                        variant="primary"
                        onClick={() => onPurchasePlan(plan.id, billingCycle)}
                      >
                        Purchase Plan
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        variant="secondary"
                        onClick={() => onNavigate('signup')}
                      >
                        Get Started Free
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Comparison Table */}
          <div className="mt-16">
            <h2 className="text-xl font-bold text-slate-900">Plan Limits & Specifications</h2>
            <div className="mt-6 overflow-x-auto saas-surface rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="py-3.5 px-5">Specification</th>
                    <th className="py-3.5 px-5">Beginner</th>
                    <th className="py-3.5 px-5 text-blue-700">Silver</th>
                    <th className="py-3.5 px-5">Gold</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5 font-medium text-slate-900">{row.feature}</td>
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-600">
                        {row.beginner}
                      </td>
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-900 font-medium">
                        {row.silver}
                      </td>
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-600">
                        {row.gold}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
