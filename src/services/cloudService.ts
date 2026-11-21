import { getSupabaseClient, SUPABASE_NOT_CONNECTED_MESSAGE } from '../lib/supabase';
import {
  BillingCycle,
  CloudFile,
  CloudFolder,
  FileCategory,
  PlanTierId,
  UpgradeRequest,
  UpgradeRequestStatus,
} from '../types/cloud';
import { categorizeFile, getExtensionFromName } from '../utils/format';

export interface ServiceResult<T = void> {
  ok: boolean;
  connected: boolean;
  data?: T;
  error?: string;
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
  uploaded_at: string;
  updated_at: string;
}

interface FolderRow {
  id: string;
  user_id: string;
  name: string;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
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

function mapFileRow(row: FileRow): CloudFile {
  const category = VALID_CATEGORIES.includes(row.category as FileCategory)
    ? (row.category as FileCategory)
    : categorizeFile(row.name, row.mime_type);

  return {
    id: row.id,
    userId: row.user_id,
    folderId: row.folder_id ?? null,
    name: row.name,
    mimeType: row.mime_type || 'application/octet-stream',
    extension: row.extension || getExtensionFromName(row.name),
    category,
    sizeBytes: Number(row.size_bytes ?? 0),
    storagePath: row.storage_path,
    uploadedAt: row.uploaded_at,
    updatedAt: row.updated_at,
  };
}

function mapFolderRow(row: FolderRow): CloudFolder {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    parentId: row.parent_id ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildSafeStoragePath(userId: string, fileName: string): string {
  const sanitized = fileName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 120);
  const safeName = sanitized || 'file';
  const uniqueSuffix = Math.random().toString(36).slice(2, 8);
  return `${userId}/${Date.now()}_${uniqueSuffix}_${safeName}`;
}

export const cloudService = {
  async fetchUserFiles(userId: string): Promise<ServiceResult<CloudFile[]>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }

    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('user_id', userId)
      .order('uploaded_at', { ascending: false });

    if (error) {
      return { ok: false, connected: true, error: error.message };
    }

    const mapped = ((data ?? []) as FileRow[]).map(mapFileRow);
    return { ok: true, connected: true, data: mapped };
  },

  async fetchUserFolders(userId: string): Promise<ServiceResult<CloudFolder[]>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }

    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .eq('user_id', userId)
      .order('name', { ascending: true });

    if (error) {
      return { ok: false, connected: true, error: error.message };
    }

    const mapped = ((data ?? []) as FolderRow[]).map(mapFolderRow);
    return { ok: true, connected: true, data: mapped };
  },

  async uploadFile(
    userId: string,
    folderId: string | null,
    file: File
  ): Promise<ServiceResult<CloudFile>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }

    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      return {
        ok: false,
        connected: true,
        error: authError?.message ?? 'Your session expired. Please sign in again.',
      };
    }

    if (authData.user.id !== userId) {
      return {
        ok: false,
        connected: true,
        error: 'Account mismatch detected. Please sign in again before uploading.',
      };
    }

    const ownerId = authData.user.id;
    const storagePath = buildSafeStoragePath(ownerId, file.name);
    const mimeType = file.type || 'application/octet-stream';
    const extension = getExtensionFromName(file.name);
    const category = categorizeFile(file.name, mimeType);

    const { error: uploadError } = await supabase.storage
      .from('user-files')
      .upload(storagePath, file, {
        contentType: mimeType,
        upsert: false,
      });

    if (uploadError) {
      return {
        ok: false,
        connected: true,
        error: uploadError.message,
      };
    }

    const { data: insertedRow, error: dbError } = await supabase
      .from('files')
      .insert({
        user_id: ownerId,
        folder_id: folderId,
        name: file.name,
        mime_type: mimeType,
        extension,
        category,
        size_bytes: file.size,
        storage_path: storagePath,
      })
      .select('*')
      .single();

    if (dbError || !insertedRow) {
      // Roll back uploaded object in storage if database metadata insert fails
      await supabase.storage.from('user-files').remove([storagePath]);
      return {
        ok: false,
        connected: true,
        error: dbError?.message ?? 'Failed to save file metadata in the database.',
      };
    }

    return {
      ok: true,
      connected: true,
      data: mapFileRow(insertedRow as FileRow),
    };
  },

  async syncUserStorageUsage(userId: string, storageUsedBytes: number): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase
      .from('profiles')
      .update({
        storage_used_bytes: Math.max(0, storageUsedBytes),
        last_active_at: new Date().toISOString(),
      })
      .eq('id', userId);
  },

  async getSignedDownloadUrl(
    storagePath: string,
    fileName: string
  ): Promise<ServiceResult<string>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }

    const { data, error } = await supabase.storage
      .from('user-files')
      .createSignedUrl(storagePath, 60, { download: fileName });

    if (error || !data?.signedUrl) {
      return {
        ok: false,
        connected: true,
        error: error?.message ?? 'Unable to generate download link.',
      };
    }

    return { ok: true, connected: true, data: data.signedUrl };
  },

  async fetchUserUpgradeRequests(
    userId: string,
    userName: string,
    userEmail: string
  ): Promise<ServiceResult<UpgradeRequest[]>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }

    const { data, error } = await supabase
      .from('upgrade_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return { ok: false, connected: true, error: error.message };
    }

    const mapped: UpgradeRequest[] = (data ?? []).map((row) => ({
      id: row.id as string,
      userId: row.user_id as string,
      userName,
      userEmail,
      currentPlanId: (row.current_plan_id as PlanTierId) || 'beginner',
      requestedPlanId: (row.requested_plan_id as PlanTierId) || 'silver',
      billingCycle: row.billing_cycle === 'annual' ? 'annual' : 'monthly',
      note: (row.note as string) ?? '',
      status: ((row.status as UpgradeRequestStatus) || 'pending'),
      reviewedBy: (row.reviewed_by as string | undefined) ?? undefined,
      reviewNote: (row.review_note as string | undefined) ?? undefined,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    }));

    return { ok: true, connected: true, data: mapped };
  },

  async requestPlanUpgrade(
    userId: string,
    currentPlanId: PlanTierId,
    requestedPlanId: PlanTierId,
    billingCycle: BillingCycle,
    note: string,
    userName = '',
    userEmail = ''
  ): Promise<ServiceResult<UpgradeRequest>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    const { data, error } = await supabase
      .from('upgrade_requests')
      .insert({
        user_id: userId,
        current_plan_id: currentPlanId,
        requested_plan_id: requestedPlanId,
        billing_cycle: billingCycle,
        note,
      })
      .select('*')
      .single();

    if (error || !data) {
      return {
        ok: false,
        connected: true,
        error: error?.message ?? 'Unable to submit upgrade request.',
      };
    }

    return {
      ok: true,
      connected: true,
      data: {
        id: data.id as string,
        userId: data.user_id as string,
        userName,
        userEmail,
        currentPlanId: (data.current_plan_id as PlanTierId) || currentPlanId,
        requestedPlanId: (data.requested_plan_id as PlanTierId) || requestedPlanId,
        billingCycle: data.billing_cycle === 'annual' ? 'annual' : 'monthly',
        note: (data.note as string) ?? note,
        status: (data.status as UpgradeRequestStatus) || 'pending',
        createdAt: data.created_at as string,
        updatedAt: data.updated_at as string,
      },
    };
  },
};
