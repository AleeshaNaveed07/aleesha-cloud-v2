import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Image as ImageIcon,
  Landmark,
  Smartphone,
  UploadCloud,
  X,
} from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../../constants/plans';
import {
  BillingCycle,
  ManualPaymentMethod,
  PlanTierId,
  UserProfile,
} from '../../types/cloud';
import { formatBytes } from '../../utils/format';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface UpgradePlanViewProps {
  user: UserProfile;
  onSubmitUpgradeRequest: (
    planId: PlanTierId,
    cycle: BillingCycle,
    paymentMethod: ManualPaymentMethod,
    receiptFile: File,
    note: string
  ) => Promise<boolean>;
}

const MOBILE_WALLET_DETAILS = {
  label: 'Mobile Wallet Transfer',
  walletNumber: '0300-1234567',
  accountTitle: 'Aleesha Cloud Services',
};

const BANK_ACCOUNT_DETAILS = {
  label: 'Bank Transfer',
  bankName: 'Meezan Bank',
  accountTitle: 'Aleesha Cloud Services',
  accountNumber: '0102-0105-987654-01',
};

export const UpgradePlanView: React.FC<UpgradePlanViewProps> = ({
  user,
  onSubmitUpgradeRequest,
}) => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<PlanTierId | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<ManualPaymentMethod>('mobile_wallet');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (receiptPreviewUrl) {
        URL.revokeObjectURL(receiptPreviewUrl);
      }
    };
  }, [receiptPreviewUrl]);

  const resetModalState = () => {
    if (receiptPreviewUrl) {
      URL.revokeObjectURL(receiptPreviewUrl);
    }
    setSelectedPlan(null);
    setPaymentMethod('mobile_wallet');
    setReceiptFile(null);
    setReceiptPreviewUrl(null);
    setNote('');
    setFormError('');
    setCopiedField(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSelectReceipt = (file: File | null) => {
    setFormError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Please upload a valid image file (PNG, JPG, WebP, or GIF) for your receipt.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFormError('Receipt image must be smaller than 10 MB.');
      return;
    }

    if (receiptPreviewUrl) {
      URL.revokeObjectURL(receiptPreviewUrl);
    }
    setReceiptFile(file);
    setReceiptPreviewUrl(URL.createObjectURL(file));
  };

  const handleCopyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    if (!receiptFile) {
      setFormError('Please upload a screenshot or photo of your payment receipt before submitting.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    const ok = await onSubmitUpgradeRequest(
      selectedPlan,
      billingCycle,
      paymentMethod,
      receiptFile,
      note.trim()
    );
    setSubmitting(false);

    if (ok) {
      resetModalState();
    }
  };

  const activeSelectedPlan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan);
  const totalAmount = activeSelectedPlan
    ? billingCycle === 'monthly'
      ? activeSelectedPlan.monthlyPriceUsd
      : activeSelectedPlan.annualPriceUsd
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Upgrade Plan</h2>
          <p className="mt-1 text-sm text-slate-600">
            Select Silver (5 GB) or Gold (20 GB), complete a manual transfer, and upload your
            payment receipt for verification.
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
                    onClick={() => {
                      setFormError('');
                      setSelectedPlan(plan.id);
                    }}
                  >
                    Upgrade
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
        onClose={() => {
          if (!submitting) resetModalState();
        }}
        title="Manual Payment & Plan Upgrade"
        description="Transfer the plan fee using one of the payment methods below and attach your receipt."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleConfirm} className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
          {/* Selected Plan Summary */}
          <div className="p-4 bg-gradient-to-r from-indigo-50/80 to-blue-50/70 border border-indigo-200/70 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {activeSelectedPlan?.name} Plan ({activeSelectedPlan?.storageLabel})
              </p>
              <p className="text-xs text-slate-600 capitalize">
                Billing Cadence: {billingCycle}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[11px] font-medium text-slate-500">Amount Due</p>
              <p className="font-mono tabular-nums text-xl font-bold text-indigo-700">
                ${totalAmount}{' '}
                <span className="text-xs font-normal text-slate-600">
                  / {billingCycle === 'monthly' ? 'month' : 'year'}
                </span>
              </p>
            </div>
          </div>

          {/* Payment Method Cards */}
          <div className="space-y-2.5">
            <p className="text-sm font-medium text-slate-800">Select Payment Method</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Mobile Wallet Transfer */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setPaymentMethod('mobile_wallet')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPaymentMethod('mobile_wallet');
                  }
                }}
                className={`rounded-xl p-4 border-2 text-left transition-all cursor-pointer ${
                  paymentMethod === 'mobile_wallet'
                    ? 'border-indigo-600 bg-indigo-50/40 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2.5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <Smartphone className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {MOBILE_WALLET_DETAILS.label}
                    </span>
                  </div>
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === 'mobile_wallet'}
                    onChange={() => setPaymentMethod('mobile_wallet')}
                    className="accent-indigo-600"
                    aria-label="Mobile Wallet Transfer"
                  />
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200/70 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Mobile Wallet Number:</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyText('wallet', MOBILE_WALLET_DETAILS.walletNumber);
                      }}
                      className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-slate-900 hover:text-indigo-700 cursor-pointer"
                      title="Copy wallet number"
                    >
                      <span>{MOBILE_WALLET_DETAILS.walletNumber}</span>
                      {copiedField === 'wallet' ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-400" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Account Title:</span>
                    <span className="font-medium text-slate-800">
                      {MOBILE_WALLET_DETAILS.accountTitle}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bank Transfer */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setPaymentMethod('bank_transfer')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPaymentMethod('bank_transfer');
                  }
                }}
                className={`rounded-xl p-4 border-2 text-left transition-all cursor-pointer ${
                  paymentMethod === 'bank_transfer'
                    ? 'border-indigo-600 bg-indigo-50/40 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2.5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Landmark className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {BANK_ACCOUNT_DETAILS.label}
                    </span>
                  </div>
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={() => setPaymentMethod('bank_transfer')}
                    className="accent-indigo-600"
                    aria-label="Bank Transfer"
                  />
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200/70 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Bank Name:</span>
                    <span className="font-semibold text-slate-900">
                      {BANK_ACCOUNT_DETAILS.bankName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Account Title:</span>
                    <span className="font-medium text-slate-800">
                      {BANK_ACCOUNT_DETAILS.accountTitle}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Account Number:</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyText('bank', BANK_ACCOUNT_DETAILS.accountNumber);
                      }}
                      className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-slate-900 hover:text-indigo-700 cursor-pointer"
                      title="Copy account number"
                    >
                      <span>{BANK_ACCOUNT_DETAILS.accountNumber}</span>
                      {copiedField === 'bank' ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Transfer Instruction */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="font-medium">
              After transferring, upload the screenshot/receipt and click Submit.
            </p>
          </div>

          {/* Receipt Upload Input */}
          <div>
            <label htmlFor="receipt-upload" className="block text-sm font-medium text-slate-800">
              Payment Screenshot / Receipt <span className="text-red-500">*</span>
            </label>
            <input
              ref={fileInputRef}
              id="receipt-upload"
              type="file"
              accept="image/*"
              onChange={(e) => handleSelectReceipt(e.target.files?.[0] ?? null)}
              className="sr-only"
            />

            {!receiptFile ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1.5 w-full border-2 border-dashed border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/30 rounded-xl p-5 text-center transition-colors cursor-pointer"
              >
                <div className="mx-auto w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Click to upload receipt screenshot
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  PNG, JPG, WebP or GIF up to 10 MB
                </p>
              </button>
            ) : (
              <div className="mt-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {receiptPreviewUrl ? (
                    <img
                      src={receiptPreviewUrl}
                      alt="Uploaded payment receipt preview"
                      className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0 bg-white"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {receiptFile.name}
                    </p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {formatBytes(receiptFile.size)}
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                    >
                      Replace screenshot
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (receiptPreviewUrl) URL.revokeObjectURL(receiptPreviewUrl);
                    setReceiptFile(null);
                    setReceiptPreviewUrl(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  aria-label="Remove receipt"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {formError && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {formError}
            </p>
          )}

          {/* Optional Note */}
          <div>
            <label htmlFor="upgrade-note" className="block text-sm font-medium text-slate-800">
              Transaction Reference / Notes (optional)
            </label>
            <textarea
              id="upgrade-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Transaction ID, sender account name, or notes for administrator..."
              className="mt-1.5 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              disabled={submitting}
              onClick={resetModalState}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Upgrade Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
