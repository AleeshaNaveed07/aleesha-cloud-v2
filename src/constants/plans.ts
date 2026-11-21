import { PlanTierId, SubscriptionPlan } from '../types/cloud';

export const MB = 1024 * 1024;
export const GB = 1024 * 1024 * 1024;

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'beginner',
    name: 'Beginner',
    tagline: 'For personal documents and getting started',
    storageQuotaBytes: 500 * MB,
    storageLabel: '500 MB',
    monthlyPriceUsd: 0,
    annualPriceUsd: 0,
    maxFileSizeBytes: 25 * MB,
    maxFileSizeLabel: '25 MB per file',
    purchasable: false,
    capabilities: [
      '500 MB private encrypted storage',
      'Basic file uploads, downloads & rename',
      'Folder creation and file organization',
      'Instant file search and metadata view',
    ],
  },
  {
    id: 'silver',
    name: 'Silver',
    tagline: 'For growing workspaces and daily client assets',
    storageQuotaBytes: 5 * GB,
    storageLabel: '5 GB',
    monthlyPriceUsd: 9,
    annualPriceUsd: 90,
    maxFileSizeBytes: 250 * MB,
    maxFileSizeLabel: '250 MB per file',
    purchasable: true,
    highlighted: true,
    capabilities: [
      '5 GB private encrypted storage',
      'Nested folder hierarchy & bulk move',
      'Priority upload bandwidth & version history',
      'Category analytics & storage optimization',
    ],
  },
  {
    id: 'gold',
    name: 'Gold',
    tagline: 'For heavy media libraries and executive teams',
    storageQuotaBytes: 20 * GB,
    storageLabel: '20 GB',
    monthlyPriceUsd: 24,
    annualPriceUsd: 240,
    maxFileSizeBytes: 2 * GB,
    maxFileSizeLabel: '2 GB per file',
    purchasable: true,
    capabilities: [
      '20 GB private encrypted storage',
      'All premium file management & bulk actions',
      'High-volume archival & priority support',
      'Extended storage quota alerts & audit exports',
    ],
  },
];

export const PLAN_MAP: Record<PlanTierId, SubscriptionPlan> = {
  beginner: SUBSCRIPTION_PLANS[0],
  silver: SUBSCRIPTION_PLANS[1],
  gold: SUBSCRIPTION_PLANS[2],
};
