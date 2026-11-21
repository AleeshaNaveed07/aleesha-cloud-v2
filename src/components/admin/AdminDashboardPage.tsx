import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Menu, RefreshCw } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../../constants/plans';
import { adminService } from '../../services/adminService';
import {
  AdminSection,
  CloudFile,
  PlanTierId,
  SubscriptionPlan,
  ToastItem,
  UpgradeRequest,
  UserProfile,
} from '../../types/cloud';
import { Button } from '../ui/Button';
import { ConnectionBanner } from '../ui/ConnectionBanner';
import { Modal } from '../ui/Modal';
import { AdminOverviewView } from './AdminOverviewView';
import { AdminPlansView } from './AdminPlansView';
import { AdminSidebar } from './AdminSidebar';
import { AdminUpgradeRequestsView } from './AdminUpgradeRequestsView';
import { AdminUserFilesView } from './AdminUserFilesView';
import { AdminUsersView } from './AdminUsersView';

interface AdminDashboardPageProps {
  adminUser: UserProfile;
  profileTableMissing: boolean;
  profileError: string;
  onOpenSupabaseConfig: () => void;
  onRetryProfileCheck: () => void;
  onLogout: () => void;
  onBackToPublic: () => void;
  onDownloadFile: (file: CloudFile) => Promise<void>;
  onNotify: (type: ToastItem['type'], title: string, message: string) => void;
}

const ADMIN_SECTION_TITLES: Record<AdminSection, string> = {
  'admin-overview': 'Overview',
  'admin-users': 'Manage Users',
  'admin-files': 'All Files',
  'admin-requests': 'Upgrade Requests',
  'admin-plans': 'Plan Tiers',
};

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  adminUser,
  profileTableMissing,
  profileError,
  onOpenSupabaseConfig,
  onRetryProfileCheck,
  onLogout,
  onBackToPublic,
  onDownloadFile,
  onNotify,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('admin-overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [files, setFiles] = useState<CloudFile[]>([]);
  const [requests, setRequests] = useState<UpgradeRequest[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>(SUBSCRIPTION_PLANS);
  const [filesOwnerFilter, setFilesOwnerFilter] = useState<string>('all');
  const [deleteFileTarget, setDeleteFileTarget] = useState<CloudFile | null>(null);
  const [deletingFile, setDeletingFile] = useState(false);

  const loadAdminSnapshot = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setLoadError('');

    const res = await adminService.fetchDashboardData();
    if (res.ok && res.data) {
      setUsers(res.data.users);
      setFiles(res.data.files);
      setRequests(res.data.upgradeRequests);
      setPlans(res.data.plans);
    } else {
      setLoadError(res.error ?? 'Unable to load platform administration data.');
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadAdminSnapshot(false);
  }, [loadAdminSnapshot]);

  const handleToggleAccountStatus = async (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'active' ? 'suspended' : 'active';

    setBusyUserId(userId);
    const res = await adminService.updateUserStatus(userId, nextStatus);
    setBusyUserId(null);

    if (!res.ok || !res.data) {
      onNotify('error', 'Status update failed', res.error ?? 'Unable to update account status.');
      return;
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: res.data! } : u))
    );
    onNotify(
      'success',
      res.data === 'suspended' ? 'Account Suspended' : 'Account Activated',
      `${target.fullName} (${target.email}) is now ${res.data}.`
    );
  };

  const handleChangeUserPlan = async (userId: string, planId: PlanTierId) => {
    const target = users.find((u) => u.id === userId);
    setBusyUserId(userId);
    const res = await adminService.updateUserPlan(userId, planId);
    setBusyUserId(null);

    if (!res.ok || !res.data) {
      onNotify('error', 'Plan assignment failed', res.error ?? 'Unable to update user plan.');
      return;
    }

    const matchedPlan = plans.find((p) => p.id === res.data);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              planId: res.data!,
              storageQuotaBytes: matchedPlan?.storageQuotaBytes ?? u.storageQuotaBytes,
            }
          : u
      )
    );
    onNotify(
      'success',
      'Plan Updated',
      `${target?.fullName ?? 'User'} assigned to ${matchedPlan?.name ?? planId} tier.`
    );
  };

  const handleDecideUpgradeRequest = async (
    requestId: string,
    decision: 'approved' | 'rejected',
    reviewNote: string
  ) => {
    const res = await adminService.decideUpgradeRequest(requestId, decision, reviewNote);
    if (!res.ok || !res.data) {
      onNotify('error', 'Review failed', res.error ?? 'Unable to process upgrade request.');
      return;
    }

    const { userId, status, appliedPlanId } = res.data;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status,
              reviewNote: reviewNote || undefined,
              reviewedBy: adminUser.id,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );

    if (status === 'approved' && appliedPlanId) {
      const matchedPlan = plans.find((p) => p.id === appliedPlanId);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                planId: appliedPlanId,
                storageQuotaBytes: matchedPlan?.storageQuotaBytes ?? u.storageQuotaBytes,
              }
            : u
        )
      );
    }

    onNotify(
      'success',
      status === 'approved' ? 'Upgrade Approved' : 'Upgrade Rejected',
      status === 'approved'
        ? `User plan updated to ${appliedPlanId?.toUpperCase()} in Supabase.`
        : 'The upgrade request has been rejected.'
    );
  };

  const handleConfirmDeleteFile = async () => {
    if (!deleteFileTarget) return;
    setDeletingFile(true);
    const res = await adminService.deleteUserFile(deleteFileTarget);
    setDeletingFile(false);

    if (!res.ok) {
      onNotify('error', 'Delete failed', res.error ?? 'Unable to remove file.');
      return;
    }

    const deleted = deleteFileTarget;
    setFiles((prev) => prev.filter((f) => f.id !== deleted.id));
    setUsers((prev) =>
      prev.map((u) =>
        u.id === deleted.userId
          ? {
              ...u,
              filesCount: Math.max(0, u.filesCount - 1),
              storageUsedBytes: Math.max(0, u.storageUsedBytes - deleted.sizeBytes),
            }
          : u
      )
    );
    setDeleteFileTarget(null);
    onNotify('success', 'File Deleted', `${deleted.name} was removed from storage and database.`);
  };

  const handleUpdatePlan = async (
    planId: SubscriptionPlan['id'],
    updates: Partial<SubscriptionPlan>
  ) => {
    const existing = plans.find((p) => p.id === planId);
    if (!existing) return;

    const payload = {
      tagline: updates.tagline ?? existing.tagline,
      monthlyPriceUsd: updates.monthlyPriceUsd ?? existing.monthlyPriceUsd,
      annualPriceUsd: updates.annualPriceUsd ?? existing.annualPriceUsd,
    };

    const res = await adminService.updateSubscriptionPlan(planId, payload);
    if (!res.ok) {
      onNotify('error', 'Plan update failed', res.error ?? 'Unable to save plan changes.');
      return;
    }

    setPlans((prev) => prev.map((p) => (p.id === planId ? { ...p, ...payload } : p)));
    onNotify('success', 'Plan Updated', `${existing.name} plan settings saved to Supabase.`);
  };

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex">
      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        adminUser={adminUser}
        pendingCount={pendingCount}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={onLogout}
        onBackToPublic={onBackToPublic}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 saas-glass-header border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400">Admin Console</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <h1 className="font-semibold text-slate-900 truncate">
                {ADMIN_SECTION_TITLES[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-slate-500 hidden md:inline">{adminUser.email}</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => loadAdminSnapshot(true)}
              disabled={refreshing}
              icon={<RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />}
            >
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          <ConnectionBanner
            context="admin"
            profileTableMissing={profileTableMissing}
            profileError={profileError}
            onOpenConfig={onOpenSupabaseConfig}
            onRetryCheck={onRetryProfileCheck}
          />

          {loadError && (
            <div
              className="flex items-start justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
              role="alert"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Failed to load admin records</p>
                  <p className="text-xs mt-0.5 text-red-700">{loadError}</p>
                </div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => loadAdminSnapshot(true)}>
                Retry
              </Button>
            </div>
          )}

          {loading ? (
            <div className="saas-surface rounded-2xl p-12 text-center text-sm text-slate-500">
              Loading platform users, files, and upgrade requests from Supabase...
            </div>
          ) : (
            <>
              {activeSection === 'admin-overview' && (
                <AdminOverviewView
                  users={users}
                  files={files}
                  requests={requests}
                  plans={plans}
                  onSelectSection={setActiveSection}
                />
              )}

              {activeSection === 'admin-users' && (
                <AdminUsersView
                  users={users}
                  busyUserId={busyUserId}
                  onToggleAccountStatus={handleToggleAccountStatus}
                  onChangeUserPlan={handleChangeUserPlan}
                  onInspectUserFiles={(userId) => {
                    setFilesOwnerFilter(userId);
                    setActiveSection('admin-files');
                  }}
                />
              )}

              {activeSection === 'admin-files' && (
                <AdminUserFilesView
                  files={files}
                  users={users}
                  initialUserFilter={filesOwnerFilter}
                  onDeleteFile={(file) => setDeleteFileTarget(file)}
                  onDownloadFile={onDownloadFile}
                />
              )}

              {activeSection === 'admin-requests' && (
                <AdminUpgradeRequestsView
                  requests={requests}
                  onDecideRequest={handleDecideUpgradeRequest}
                />
              )}

              {activeSection === 'admin-plans' && (
                <AdminPlansView
                  plans={plans}
                  users={users}
                  onUpdatePlan={handleUpdatePlan}
                />
              )}
            </>
          )}
        </main>
      </div>

      <Modal
        open={deleteFileTarget !== null}
        onClose={() => {
          if (!deletingFile) setDeleteFileTarget(null);
        }}
        title="Delete User File"
        description="Confirm permanent removal from Supabase Storage and Database."
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-700">
            Are you sure you want to permanently delete{' '}
            <span className="font-semibold text-slate-900">{deleteFileTarget?.name}</span>{' '}
            {deleteFileTarget?.ownerEmail ? `owned by ${deleteFileTarget.ownerEmail}` : ''}?
          </p>
          <div className="flex justify-end gap-2.5">
            <Button
              variant="ghost"
              disabled={deletingFile}
              onClick={() => setDeleteFileTarget(null)}
            >
              Cancel
            </Button>
            <Button variant="danger" loading={deletingFile} onClick={handleConfirmDeleteFile}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
