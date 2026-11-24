export type UserRole = 'user' | 'admin';

export type AccountStatus = 'active' | 'suspended';

export type PlanTierId = 'beginner' | 'silver' | 'gold';

export type UpgradeRequestStatus = 'pending' | 'approved' | 'rejected';

export type BillingCycle = 'monthly' | 'annual';

export type FileCategory =
  | 'document'
  | 'image'
  | 'spreadsheet'
  | 'archive'
  | 'video'
  | 'audio'
  | 'other';

export interface SubscriptionPlan {
  id: PlanTierId;
  name: string;
  tagline: string;
  storageQuotaBytes: number;
  storageLabel: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  maxFileSizeBytes: number;
  maxFileSizeLabel: string;
  capabilities: string[];
  purchasable: boolean;
  highlighted?: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  organization: string;
  role: UserRole;
  status: AccountStatus;
  planId: PlanTierId;
  storageUsedBytes: number;
  storageQuotaBytes: number;
  filesCount: number;
  foldersCount: number;
  createdAt: string;
  lastActiveAt: string;
}

export interface CloudFolder {
  id: string;
  userId: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CloudFile {
  id: string;
  userId: string;
  ownerName?: string;
  ownerEmail?: string;
  folderId: string | null;
  name: string;
  mimeType: string;
  extension: string;
  category: FileCategory;
  sizeBytes: number;
  storagePath: string;
  deletedAt: string | null;
  uploadedAt: string;
  updatedAt: string;
}

export type ManualPaymentMethod = 'mobile_wallet' | 'bank_transfer';

export interface UpgradeRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  currentPlanId: PlanTierId;
  requestedPlanId: PlanTierId;
  billingCycle: BillingCycle;
  note: string;
  receiptUrl?: string;
  status: UpgradeRequestStatus;
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicPage =
  | 'home'
  | 'about'
  | 'services'
  | 'pricing'
  | 'contact'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'update-password'
  | 'reset-password';

export type DashboardSection =
  | 'overview'
  | 'my-files'
  | 'my-folders'
  | 'recent-files'
  | 'trash'
  | 'upload-files'
  | 'storage-usage'
  | 'my-subscription'
  | 'upgrade-plan'
  | 'settings';

export type AdminSection =
  | 'admin-overview'
  | 'admin-users'
  | 'admin-files'
  | 'admin-requests'
  | 'admin-plans';

export type AppViewMode = 'public' | 'dashboard' | 'admin';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}
