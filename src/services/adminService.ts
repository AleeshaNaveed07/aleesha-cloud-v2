import { PLAN_MAP, SUBSCRIPTION_PLANS } from '../constants/plans';
import {
  ensureAuthenticatedSession,
  getSupabaseClient,
  SUPABASE_NOT_CONNECTED_MESSAGE,
} from '../lib/supabase';
import {
  AccountStatus,
  BillingCycle,
  CloudFile,
  FileCategory,
  PlanTierId,
  SubscriptionPlan,
  UpgradeRequest,
  UpgradeRequestStatus,
  UserProfile,
  UserRole,
} from '../types/cloud';
import { categorizeFile, formatBytes, getExtensionFromName } from '../utils/format';

export interface AdminResult<T = void> {
  ok: boolean;
  connected: boolean;
  data?: T;
  error?: string;
}

export interface AdminDashboardSnapshot {
  users: UserProfile[];
  files: CloudFile[];
  upgradeRequests: UpgradeRequest[];
  plans: SubscriptionPlan[];
}

interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  organization: string;
  role: string;
  status: string;
  plan_id: string;
  storage_used_bytes: number;
  created_at: string;
  last_active_at: string;
}

interface FileRow {
  id: string;
  user_id: string;
  folder_id: string | null;
  name: string;
  mime_type: string;
  extension: string;
  category: string;
  size_bytes: number;
  storage_path: string;
  deleted_at?: string | null;
  uploaded_at: string;
  updated_at: string;
}

interface FolderCountRow {
  id: string;
  user_id: string;
}

interface UpgradeRequestRow {
  id: string;
  user_id: string;
  current_plan_id: string;
  requested_plan_id: string;
  billing_cycle: string;
  note: string;
  receipt_url?: string | null;
  status: string;
  reviewed_by: string | null;
  review_note: string | null;
  created_at: string;
  updated_at: string;
}

interface SubscriptionPlanRow {
  id: string;
  name: string;
  tagline: string;
  storage_quota_bytes: number;
  monthly_price_usd: number;
  annual_price_usd: number;
  max_file_size_bytes: number;
  purchasable: boolean;
}

const VALID_CATEGORIES: FileCategory[] = [
  'document',
  'image',
  'spreadsheet',
  'archive',
  'video',
  'audio',
  'other',
];

function normalizePlanId(value: string): PlanTierId {
  const normalized = (value ?? '').trim().toLowerCase();
  return normalized === 'silver' || normalized === 'gold' ? normalized : 'beginner';
}

function mapProfile(
  row: ProfileRow,
  fileStats?: { count: number; totalBytes: number },
  folderCount = 0
): UserProfile {
  const planId = normalizePlanId(row.plan_id);
  const role: UserRole =
    (row.role ?? '').trim().toLowerCase() === 'admin' ? 'admin' : 'user';
  const status: AccountStatus =
    (row.status ?? '').trim().toLowerCase() === 'suspended' ? 'suspended' : 'active';
  const plan = PLAN_MAP[planId];

  const storageUsedBytes =
    fileStats && fileStats.count > 0 ? fileStats.totalBytes : Number(row.storage_used_bytes ?? 0);

  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    organization: row.organization ?? '',
    role,
    status,
    planId,
    storageUsedBytes,
    storageQuotaBytes: plan.storageQuotaBytes,
    filesCount: fileStats?.count ?? 0,
    foldersCount: folderCount,
    createdAt: row.created_at,
    lastActiveAt: row.last_active_at,
  };
}

function mapFile(row: FileRow, ownerMap: Map<string, ProfileRow>): CloudFile {
  const owner = ownerMap.get(row.user_id);
  const category = VALID_CATEGORIES.includes(row.category as FileCategory)
    ? (row.category as FileCategory)
    : categorizeFile(row.name, row.mime_type);

  return {
    id: row.id,
    userId: row.user_id,
    ownerName: owner?.full_name ?? 'Unknown User',
    ownerEmail: owner?.email ?? '—',
    folderId: row.folder_id ?? null,
    name: row.name,
    mimeType: row.mime_type || 'application/octet-stream',
    extension: row.extension || getExtensionFromName(row.name),
    category,
    sizeBytes: Number(row.size_bytes ?? 0),
    storagePath: row.storage_path,
    deletedAt: row.deleted_at ?? null,
    uploadedAt: row.uploaded_at,
    updatedAt: row.updated_at,
  };
}

function mapUpgradeRequest(
  row: UpgradeRequestRow,
  ownerMap: Map<string, ProfileRow>
): UpgradeRequest {
  const owner = ownerMap.get(row.user_id);
  const billingCycle: BillingCycle = row.billing_cycle === 'annual' ? 'annual' : 'monthly';
  const status: UpgradeRequestStatus =
    row.status === 'approved' || row.status === 'rejected' ? row.status : 'pending';

  return {
    id: row.id,
    userId: row.user_id,
    userName: owner?.full_name ?? 'Unknown User',
    userEmail: owner?.email ?? '—',
    currentPlanId: normalizePlanId(row.current_plan_id),
    requestedPlanId: normalizePlanId(row.requested_plan_id),
    billingCycle,
    note: row.note ?? '',
    receiptUrl: row.receipt_url ?? undefined,
    status,
    reviewedBy: row.reviewed_by ?? undefined,
    reviewNote: row.review_note ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPlan(row: SubscriptionPlanRow): SubscriptionPlan {
  const id = normalizePlanId(row.id);
  const base = PLAN_MAP[id];
  return {
    ...base,
    name: row.name || base.name,
    tagline: row.tagline || base.tagline,
    storageQuotaBytes: Number(row.storage_quota_bytes ?? base.storageQuotaBytes),
    storageLabel: formatBytes(Number(row.storage_quota_bytes ?? base.storageQuotaBytes), 0),
    monthlyPriceUsd: Number(row.monthly_price_usd ?? base.monthlyPriceUsd),
    annualPriceUsd: Number(row.annual_price_usd ?? base.annualPriceUsd),
    maxFileSizeBytes: Number(row.max_file_size_bytes ?? base.maxFileSizeBytes),
    maxFileSizeLabel: formatBytes(Number(row.max_file_size_bytes ?? base.maxFileSizeBytes), 0),
    purchasable: Boolean(row.purchasable),
  };
}

async function verifyActiveAdminSession() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { supabase: null, adminId: null, error: SUPABASE_NOT_CONNECTED_MESSAGE };
  }

  const activeSession = await ensureAuthenticatedSession(supabase);
  if (!activeSession?.access_token) {
    return {
      supabase,
      adminId: null,
      error: 'Authentication required. Please sign in again.',
    };
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    return {
      supabase,
      adminId: null,
      error: authError?.message ?? 'Authentication required.',
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, role, status')
    .eq('id', authData.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return {
      supabase,
      adminId: null,
      error: profileError?.message ?? 'Unable to verify administrator profile.',
    };
  }

  const normalizedRole = (profile.role ?? '').trim().toLowerCase();
  const normalizedStatus = (profile.status ?? '').trim().toLowerCase();
  if (normalizedRole !== 'admin' || normalizedStatus !== 'active') {
    return {
      supabase,
      adminId: null,
      error: 'Access Denied: Active administrator role is required.',
    };
  }

  return { supabase, adminId: authData.user.id, error: null };
}

export const adminService = {
  /**
   * Fetches all registered users, platform files, upgrade requests, and plans.
   * Protected by Supabase RLS (`public.is_admin()` checks `role = 'admin' and status = 'active'`).
   */
  async fetchDashboardData(): Promise<AdminResult<AdminDashboardSnapshot>> {
    const authCheck = await verifyActiveAdminSession();
    if (!authCheck.supabase) {
      return { ok: false, connected: false, error: authCheck.error ?? SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    if (!authCheck.adminId || authCheck.error) {
      return { ok: false, connected: true, error: authCheck.error ?? 'Access Denied.' };
    }

    const supabase = authCheck.supabase;

    const [profilesRes, filesRes, foldersRes, requestsRes, plansRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('files').select('*').order('uploaded_at', { ascending: false }),
      supabase.from('folders').select('id, user_id'),
      supabase.from('upgrade_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('subscription_plans').select('*'),
    ]);

    if (profilesRes.error) {
      return { ok: false, connected: true, error: profilesRes.error.message };
    }
    if (filesRes.error) {
      return { ok: false, connected: true, error: filesRes.error.message };
    }
    if (requestsRes.error) {
      return { ok: false, connected: true, error: requestsRes.error.message };
    }

    const profileRows = (profilesRes.data ?? []) as ProfileRow[];
    const fileRows = (filesRes.data ?? []) as FileRow[];
    const folderRows = (foldersRes.data ?? []) as FolderCountRow[];
    const requestRows = (requestsRes.data ?? []) as UpgradeRequestRow[];

    const ownerMap = new Map<string, ProfileRow>();
    for (const p of profileRows) {
      ownerMap.set(p.id, p);
    }

    const fileStatsByUser = new Map<string, { count: number; totalBytes: number }>();
    for (const f of fileRows) {
      const current = fileStatsByUser.get(f.user_id) ?? { count: 0, totalBytes: 0 };
      current.count += 1;
      current.totalBytes += Number(f.size_bytes ?? 0);
      fileStatsByUser.set(f.user_id, current);
    }

    const folderCountByUser = new Map<string, number>();
    for (const fld of folderRows) {
      folderCountByUser.set(fld.user_id, (folderCountByUser.get(fld.user_id) ?? 0) + 1);
    }

    const users = profileRows.map((row) =>
      mapProfile(row, fileStatsByUser.get(row.id), folderCountByUser.get(row.id) ?? 0)
    );
    const files = fileRows.map((row) => mapFile(row, ownerMap));
    const upgradeRequests = requestRows.map((row) => mapUpgradeRequest(row, ownerMap));

    const plans =
      !plansRes.error && plansRes.data && plansRes.data.length > 0
        ? (plansRes.data as SubscriptionPlanRow[]).map(mapPlan)
        : SUBSCRIPTION_PLANS;

    return {
      ok: true,
      connected: true,
      data: {
        users,
        files,
        upgradeRequests,
        plans,
      },
    };
  },

  /**
   * Activates or suspends a user account by updating profiles.status.
   * Enforced server-side via Supabase RLS (`public.is_admin()`).
   */
  async updateUserStatus(
    targetUserId: string,
    nextStatus: AccountStatus
  ): Promise<AdminResult<AccountStatus>> {
    const authCheck = await verifyActiveAdminSession();
    if (!authCheck.supabase) {
      return { ok: false, connected: false, error: authCheck.error ?? SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    if (!authCheck.adminId || authCheck.error) {
      return { ok: false, connected: true, error: authCheck.error ?? 'Access Denied.' };
    }

    if (targetUserId === authCheck.adminId && nextStatus === 'suspended') {
      return {
        ok: false,
        connected: true,
        error: 'You cannot suspend your own active administrator account.',
      };
    }

    const { data, error } = await authCheck.supabase
      .from('profiles')
      .update({ status: nextStatus })
      .eq('id', targetUserId)
      .select('status')
      .single();

    if (error || !data) {
      return {
        ok: false,
        connected: true,
        error: error?.message ?? 'Failed to update user status.',
      };
    }

    return {
      ok: true,
      connected: true,
      data: data.status === 'suspended' ? 'suspended' : 'active',
    };
  },

  /**
   * Assigns a subscription plan tier to a user in profiles.plan_id.
   */
  async updateUserPlan(
    targetUserId: string,
    planId: PlanTierId
  ): Promise<AdminResult<PlanTierId>> {
    const authCheck = await verifyActiveAdminSession();
    if (!authCheck.supabase) {
      return { ok: false, connected: false, error: authCheck.error ?? SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    if (!authCheck.adminId || authCheck.error) {
      return { ok: false, connected: true, error: authCheck.error ?? 'Access Denied.' };
    }

    const { data, error } = await authCheck.supabase
      .from('profiles')
      .update({ plan_id: planId })
      .eq('id', targetUserId)
      .select('plan_id')
      .single();

    if (error || !data) {
      return {
        ok: false,
        connected: true,
        error: error?.message ?? 'Failed to update user plan.',
      };
    }

    return {
      ok: true,
      connected: true,
      data: normalizePlanId(data.plan_id),
    };
  },

  /**
   * Approves or rejects a plan upgrade request.
   * When approved, also updates the user's profiles.plan_id to the requested plan.
   */
  async decideUpgradeRequest(
    requestId: string,
    decision: 'approved' | 'rejected',
    reviewNote: string
  ): Promise<
    AdminResult<{
      requestId: string;
      userId: string;
      status: 'approved' | 'rejected';
      appliedPlanId?: PlanTierId;
    }>
  > {
    const authCheck = await verifyActiveAdminSession();
    if (!authCheck.supabase) {
      return { ok: false, connected: false, error: authCheck.error ?? SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    if (!authCheck.adminId || authCheck.error) {
      return { ok: false, connected: true, error: authCheck.error ?? 'Access Denied.' };
    }

    const supabase = authCheck.supabase;
    const nowIso = new Date().toISOString();

    const { data: updatedReq, error: reqError } = await supabase
      .from('upgrade_requests')
      .update({
        status: decision,
        reviewed_by: authCheck.adminId,
        review_note: reviewNote || null,
        updated_at: nowIso,
      })
      .eq('id', requestId)
      .eq('status', 'pending')
      .select('id, user_id, requested_plan_id, status')
      .single();

    if (reqError || !updatedReq) {
      return {
        ok: false,
        connected: true,
        error: reqError?.message ?? 'Upgrade request was already reviewed or not found.',
      };
    }

    const requestedPlanId = normalizePlanId(updatedReq.requested_plan_id);

    if (decision === 'approved') {
      const { error: planError } = await supabase
        .from('profiles')
        .update({ plan_id: requestedPlanId })
        .eq('id', updatedReq.user_id);

      if (planError) {
        return {
          ok: false,
          connected: true,
          error: `Request approved, but updating user's plan_id failed: ${planError.message}`,
        };
      }
    }

    return {
      ok: true,
      connected: true,
      data: {
        requestId: updatedReq.id,
        userId: updatedReq.user_id,
        status: decision,
        appliedPlanId: decision === 'approved' ? requestedPlanId : undefined,
      },
    };
  },

  /**
   * Deletes a user file from Supabase Storage and the files table (admin moderation).
   */
  async deleteUserFile(file: CloudFile): Promise<AdminResult> {
    const authCheck = await verifyActiveAdminSession();
    if (!authCheck.supabase) {
      return { ok: false, connected: false, error: authCheck.error ?? SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    if (!authCheck.adminId || authCheck.error) {
      return { ok: false, connected: true, error: authCheck.error ?? 'Access Denied.' };
    }

    const supabase = authCheck.supabase;

    const { error: storageError } = await supabase.storage
      .from('user-files')
      .remove([file.storagePath]);

    if (storageError) {
      return { ok: false, connected: true, error: storageError.message };
    }

    const { error: dbError } = await supabase.from('files').delete().eq('id', file.id);
    if (dbError) {
      return { ok: false, connected: true, error: dbError.message };
    }

    return { ok: true, connected: true };
  },

  /**
   * Updates plan tagline and pricing in subscription_plans (admin only via RLS).
   */
  async updateSubscriptionPlan(
    planId: PlanTierId,
    updates: { tagline: string; monthlyPriceUsd: number; annualPriceUsd: number }
  ): Promise<AdminResult> {
    const authCheck = await verifyActiveAdminSession();
    if (!authCheck.supabase) {
      return { ok: false, connected: false, error: authCheck.error ?? SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    if (!authCheck.adminId || authCheck.error) {
      return { ok: false, connected: true, error: authCheck.error ?? 'Access Denied.' };
    }

    const { error } = await authCheck.supabase
      .from('subscription_plans')
      .update({
        tagline: updates.tagline,
        monthly_price_usd: updates.monthlyPriceUsd,
        annual_price_usd: updates.annualPriceUsd,
        updated_at: new Date().toISOString(),
      })
      .eq('id', planId);

    if (error) {
      return { ok: false, connected: true, error: error.message };
    }

    return { ok: true, connected: true };
  },
};
