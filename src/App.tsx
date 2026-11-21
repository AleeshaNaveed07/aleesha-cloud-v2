import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { Loader2, ShieldAlert } from 'lucide-react';
import { AdminDashboardPage } from './components/admin/AdminDashboardPage';
import { AdminProtectedRoute } from './components/admin/AdminProtectedRoute';
import { ForgotPasswordPage } from './components/auth/ForgotPasswordPage';
import { LoginPage } from './components/auth/LoginPage';
import { ResetPasswordPage } from './components/auth/ResetPasswordPage';
import { SignUpPage } from './components/auth/SignUpPage';
import { SupabaseConfigModal } from './components/auth/SupabaseConfigModal';
import { DashboardSidebar } from './components/dashboard/DashboardSidebar';
import { DashboardTopBar } from './components/dashboard/DashboardTopBar';
import { FileManagerView } from './components/dashboard/FileManagerView';
import { MyFoldersView } from './components/dashboard/MyFoldersView';
import { OverviewView } from './components/dashboard/OverviewView';
import { RecentFilesView } from './components/dashboard/RecentFilesView';
import { SettingsProfileView } from './components/dashboard/SettingsProfileView';
import { StorageUsageView } from './components/dashboard/StorageUsageView';
import { SubscriptionView } from './components/dashboard/SubscriptionView';
import { UpgradePlanView } from './components/dashboard/UpgradePlanView';
import { UploadBatchResult, UploadFilesView } from './components/dashboard/UploadFilesView';
import { AboutPage } from './components/landing/AboutPage';
import { ContactPage } from './components/landing/ContactPage';
import { HomePage } from './components/landing/HomePage';
import { LandingFooter } from './components/landing/LandingFooter';
import { LandingNavbar } from './components/landing/LandingNavbar';
import { PricingPage } from './components/landing/PricingPage';
import { ServicesPage } from './components/landing/ServicesPage';
import { AleeshaLogo } from './components/ui/AleeshaLogo';
import { Button } from './components/ui/Button';
import { ConnectionBanner } from './components/ui/ConnectionBanner';
import { Modal } from './components/ui/Modal';
import { ToastContainer } from './components/ui/ToastContainer';
import { PLAN_MAP } from './constants/plans';
import {
  getSupabaseClient,
  isSupabaseReady,
  subscribeSupabaseConfig,
  SUPABASE_NOT_CONNECTED_MESSAGE,
} from './lib/supabase';
import { authService, ProfileFetchResult } from './services/authService';
import { cloudService } from './services/cloudService';
import {
  AppViewMode,
  BillingCycle,
  CloudFile,
  CloudFolder,
  DashboardSection,
  PlanTierId,
  PublicPage,
  ToastItem,
  UpgradeRequest,
  UserProfile,
} from './types/cloud';

const EMPTY_USER_PROFILE: UserProfile = {
  id: '',
  fullName: '',
  email: '',
  organization: '',
  role: 'user',
  status: 'active',
  planId: 'beginner',
  storageUsedBytes: 0,
  storageQuotaBytes: PLAN_MAP.beginner.storageQuotaBytes,
  filesCount: 0,
  foldersCount: 0,
  createdAt: new Date().toISOString(),
  lastActiveAt: new Date().toISOString(),
};

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [currentHash, setCurrentHash] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.hash : ''
  );
  const [viewMode, setViewMode] = useState<AppViewMode>('public');
  const [publicPage, setPublicPage] = useState<PublicPage>('home');
  const [dashboardSection, setDashboardSection] = useState<DashboardSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navigatePath = useCallback((nextPath: '/' | '/admin') => {
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState({}, '', nextPath);
      }
    }
    setCurrentPath(nextPath);
    setCurrentHash('');
  }, []);

  useEffect(() => {
    const syncLocation = () => {
      setCurrentPath(window.location.pathname);
      setCurrentHash(window.location.hash);
    };
    window.addEventListener('popstate', syncLocation);
    window.addEventListener('hashchange', syncLocation);
    return () => {
      window.removeEventListener('popstate', syncLocation);
      window.removeEventListener('hashchange', syncLocation);
    };
  }, []);

  // Supabase connection config modal & reactive trigger
  const [supabaseConfigOpen, setSupabaseConfigOpen] = useState(false);
  const [configVersion, setConfigVersion] = useState(0);

  // Real Supabase Auth Session State
  const [session, setSession] = useState<Session | null>(null);
  const [authInitializing, setAuthInitializing] = useState<boolean>(isSupabaseReady());
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [authRedirectNotice, setAuthRedirectNotice] = useState<string>('');
  const [profileTableMissing, setProfileTableMissing] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string>('');

  // Authenticated User Profile State
  const [currentUser, setCurrentUser] = useState<UserProfile>(EMPTY_USER_PROFILE);
  const hydratingPromiseRef = useRef<{
    userId: string;
    promise: Promise<ProfileFetchResult | null>;
  } | null>(null);

  // Toast Notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const pushToast = useCallback(
    (type: ToastItem['type'], title: string, message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    []
  );

  // Workspace Data State
  const [folders, setFolders] = useState<CloudFolder[]>([]);
  const [files, setFiles] = useState<CloudFile[]>([]);
  const [upgradeRequests, setUpgradeRequests] = useState<UpgradeRequest[]>([]);

  // File Manager Navigation & Modals
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [fileSearchQuery, setFileSearchQuery] = useState('');

  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const [renameTarget, setRenameTarget] = useState<
    { kind: 'file'; item: CloudFile } | { kind: 'folder'; item: CloudFolder } | null
  >(null);
  const [renameValue, setRenameValue] = useState('');

  const [moveFileTarget, setMoveFileTarget] = useState<CloudFile | null>(null);
  const [moveDestinationId, setMoveDestinationId] = useState<string>('');

  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'user-file'; item: CloudFile }
    | { kind: 'folder'; item: CloudFolder }
    | { kind: 'admin-file'; item: CloudFile }
    | null
  >(null);

  const hydrateUserProfile = useCallback(
    async (authUser: User, sessionOverride?: Session | null): Promise<ProfileFetchResult | null> => {
      if (hydratingPromiseRef.current?.userId === authUser.id) {
        return hydratingPromiseRef.current.promise;
      }

      const task = (async (): Promise<ProfileFetchResult | null> => {
        setProfileLoading(true);
        try {
          const res = await authService.ensureProfile(authUser, undefined, sessionOverride);
          if (res.ok && res.data) {
            const [filesRes, foldersRes, requestsRes] = await Promise.all([
              cloudService.fetchUserFiles(authUser.id),
              cloudService.fetchUserFolders(authUser.id),
              cloudService.fetchUserUpgradeRequests(
                authUser.id,
                res.data.profile.fullName,
                res.data.profile.email
              ),
            ]);
            const loadedFiles = filesRes.ok && filesRes.data ? filesRes.data : [];
            const loadedFolders = foldersRes.ok && foldersRes.data ? foldersRes.data : [];
            const loadedRequests = requestsRes.ok && requestsRes.data ? requestsRes.data : [];
            const computedStorageUsed = loadedFiles.reduce((sum, f) => sum + f.sizeBytes, 0);

            setFiles(loadedFiles);
            setFolders(loadedFolders);
            setUpgradeRequests(loadedRequests);
            setCurrentUser({
              ...res.data.profile,
              storageUsedBytes:
                loadedFiles.length > 0 ? computedStorageUsed : res.data.profile.storageUsedBytes,
              filesCount: loadedFiles.length,
              foldersCount: loadedFolders.length,
            });
            setProfileTableMissing(res.data.tableMissing);
            setProfileError(res.data.profileError ?? '');
            return res.data;
          }
          return null;
        } finally {
          setProfileLoading(false);
          if (hydratingPromiseRef.current?.userId === authUser.id) {
            hydratingPromiseRef.current = null;
          }
        }
      })();

      hydratingPromiseRef.current = { userId: authUser.id, promise: task };
      return task;
    },
    []
  );

  const handleRetryProfileCheck = useCallback(async () => {
    if (!session?.user) return;
    const result = await hydrateUserProfile(session.user, session);
    if (result && !result.tableMissing && !result.profileError) {
      pushToast('success', 'Database Connected', 'Your public.profiles table is active and synced.');
    }
  }, [session, hydrateUserProfile, pushToast]);

  // Re-run session listener whenever Supabase credentials are updated
  useEffect(() => {
    return subscribeSupabaseConfig(() => {
      setConfigVersion((v) => v + 1);
    });
  }, []);

  // Initialize and maintain real Supabase Auth session
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setSession(null);
      setCurrentUser(EMPTY_USER_PROFILE);
      setProfileTableMissing(false);
      setProfileError('');
      setAuthInitializing(false);
      return;
    }

    let mounted = true;
    let deferredTimer: number | null = null;
    setAuthInitializing(true);

    const initSession = async () => {
      const res = await authService.getSession();
      if (!mounted) return;
      const activeSession = res.data?.session ?? null;
      setSession(activeSession);
      if (activeSession?.user) {
        const profileRes = await hydrateUserProfile(activeSession.user, activeSession);
        if (
          mounted &&
          profileRes?.profile.role === 'admin' &&
          profileRes.profile.status === 'active'
        ) {
          navigatePath('/admin');
          setViewMode('admin');
        }
      } else {
        setCurrentUser(EMPTY_USER_PROFILE);
        setProfileTableMissing(false);
        setProfileError('');
      }
      if (mounted) setAuthInitializing(false);
    };

    initSession();

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);

      if (event === 'PASSWORD_RECOVERY') {
        navigatePath('/');
        setViewMode('public');
        setPublicPage('reset-password');
        return;
      }

      if (deferredTimer !== null) {
        window.clearTimeout(deferredTimer);
      }

      // Defer Supabase DB reads outside synchronous auth callback to avoid client lock contention
      deferredTimer = window.setTimeout(async () => {
        if (!mounted) return;
        if (nextSession?.user) {
          const profileRes = await hydrateUserProfile(nextSession.user, nextSession);
          if (
            mounted &&
            event === 'SIGNED_IN' &&
            profileRes?.profile.role === 'admin' &&
            profileRes.profile.status === 'active'
          ) {
            navigatePath('/admin');
            setViewMode('admin');
          }
        } else {
          setCurrentUser(EMPTY_USER_PROFILE);
          setProfileTableMissing(false);
          setProfileError('');
          setFiles([]);
          setFolders([]);
          setUpgradeRequests([]);
          setViewMode('public');
        }
      }, 0);
    });

    return () => {
      mounted = false;
      if (deferredTimer !== null) {
        window.clearTimeout(deferredTimer);
      }
      listener.subscription.unsubscribe();
    };
  }, [configVersion, hydrateUserProfile, navigatePath]);

  // Refresh user role/status from Supabase when returning to the tab
  useEffect(() => {
    if (!session?.user) return;
    const onFocus = () => {
      authService.ensureProfile(session.user, undefined, session).then((res) => {
        if (res.ok && res.data) {
          const refreshed = res.data.profile;
          setCurrentUser((prev) => ({
            ...prev,
            role: refreshed.role,
            status: refreshed.status,
            planId: refreshed.planId,
            storageQuotaBytes: refreshed.storageQuotaBytes,
          }));
          setProfileTableMissing(res.data.tableMissing);
          setProfileError(res.data.profileError ?? '');
          if (refreshed.role === 'admin' && refreshed.status === 'active' && viewMode === 'dashboard') {
            navigatePath('/admin');
            setViewMode('admin');
          }
        }
      });
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [session, viewMode, navigatePath]);

  // Protected Route Guard for Dashboard & Admin
  const openProtectedAdmin = useCallback(() => {
    navigatePath('/admin');
    if (!session) {
      setAuthRedirectNotice('Please sign in with an administrator account.');
      return;
    }
    if (currentUser.role !== 'admin' || currentUser.status !== 'active') {
      pushToast('error', 'Access Denied', 'Administrator role is required to open /admin.');
      return;
    }
    setAuthRedirectNotice('');
    setViewMode('admin');
  }, [session, currentUser.role, currentUser.status, navigatePath, pushToast]);

  const openProtectedDashboard = useCallback(
    (targetSection: DashboardSection = 'overview') => {
      if (!session) {
        navigatePath('/');
        setAuthRedirectNotice('Please sign in to access your Aleesha Cloud dashboard.');
        setViewMode('public');
        setPublicPage('login');
        return;
      }
      // Strictly separate Admin Console from the standard user dashboard
      if (currentUser.role === 'admin' && currentUser.status === 'active') {
        openProtectedAdmin();
        return;
      }
      navigatePath('/');
      setAuthRedirectNotice('');
      setViewMode('dashboard');
      setDashboardSection(targetSection);
    },
    [session, currentUser.role, currentUser.status, navigatePath, openProtectedAdmin]
  );

  const handleAuthSuccess = async (_userId: string, email: string) => {
    setAuthRedirectNotice('');
    const sessionRes = await authService.getSession();
    const activeSession = sessionRes.data?.session ?? null;
    if (activeSession?.user) {
      setSession(activeSession);
      const profileRes = await hydrateUserProfile(activeSession.user, activeSession);
      const isActiveAdmin =
        profileRes?.profile.role === 'admin' && profileRes.profile.status === 'active';

      if (isActiveAdmin) {
        navigatePath('/admin');
        setViewMode('admin');
      } else {
        navigatePath('/');
        setViewMode('dashboard');
        setDashboardSection('overview');
      }
      pushToast('success', 'Signed in', `Welcome back, ${email}`);
    }
  };

  const handleLogout = async () => {
    const res = await authService.signOut();
    if (!res.ok) {
      pushToast('error', 'Logout failed', res.error ?? 'Unable to sign out.');
      return;
    }
    setSession(null);
    setCurrentUser(EMPTY_USER_PROFILE);
    setFolders([]);
    setFiles([]);
    setUpgradeRequests([]);
    navigatePath('/');
    setViewMode('public');
    setPublicPage('login');
    pushToast('info', 'Signed out', 'Your session has been closed.');
  };

  const handleUpdateProfile = async (
    fullName: string,
    organization: string
  ): Promise<boolean> => {
    if (!session?.user) return false;
    const res = await authService.updateProfile(session.user.id, { fullName, organization });
    if (!res.ok || !res.data) {
      pushToast(
        'error',
        'Profile update failed',
        res.error ?? 'Ensure the profiles table exists in Supabase.'
      );
      return false;
    }
    setCurrentUser(res.data);
    pushToast('success', 'Profile updated', 'Your profile changes have been saved to Supabase.');
    return true;
  };

  const handlePlanPurchaseFromLanding = (planId: PlanTierId, _cycle?: BillingCycle) => {
    if (!session) {
      setAuthRedirectNotice(`Sign in or create an account to select the ${PLAN_MAP[planId].name} plan.`);
      setPublicPage('login');
      return;
    }
    if (currentUser.role === 'admin' && currentUser.status === 'active') {
      openProtectedAdmin();
      return;
    }
    setViewMode('dashboard');
    setDashboardSection('upgrade-plan');
  };

  const notifyNextPhase = (featureName: string) => {
    pushToast(
      'info',
      `${featureName} pending next step`,
      isSupabaseReady()
        ? `${featureName} will be connected to Supabase Storage and PostgreSQL in the next step.`
        : SUPABASE_NOT_CONNECTED_MESSAGE
    );
  };

  const handleCreateFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateFolderOpen(false);
    setNewFolderName('');
    notifyNextPhase('Folder creation');
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRenameTarget(null);
    notifyNextPhase('Rename operation');
  };

  const handleMoveFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMoveFileTarget(null);
    notifyNextPhase('Move file');
  };

  const handleConfirmDelete = () => {
    setDeleteTarget(null);
    notifyNextPhase('Delete operation');
  };

  const handleDownloadFile = async (file: CloudFile) => {
    const res = await cloudService.getSignedDownloadUrl(file.storagePath, file.name);
    if (!res.ok || !res.data) {
      pushToast('error', 'Download failed', res.error ?? 'Unable to download this file.');
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = res.data;
    anchor.download = file.name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleExecuteUpload = async (
    incomingFiles: File[],
    targetFolderId: string | null
  ): Promise<UploadBatchResult> => {
    if (!isSupabaseReady() || !session?.user) {
      const message = SUPABASE_NOT_CONNECTED_MESSAGE;
      pushToast('error', 'Upload unavailable', message);
      return {
        uploaded: [],
        failed: incomingFiles.map((file) => ({ fileName: file.name, error: message })),
      };
    }

    const uploaded: CloudFile[] = [];
    const failed: { fileName: string; error: string }[] = [];

    for (const file of incomingFiles) {
      const res = await cloudService.uploadFile(session.user.id, targetFolderId, file);
      if (res.ok && res.data) {
        uploaded.push(res.data);
      } else {
        failed.push({
          fileName: file.name,
          error: res.error ?? 'Failed to upload file.',
        });
      }
    }

    if (uploaded.length > 0) {
      const addedBytes = uploaded.reduce((sum, f) => sum + f.sizeBytes, 0);
      const nextUsedBytes = currentUser.storageUsedBytes + addedBytes;

      setFiles((prev) => [...uploaded, ...prev]);
      setCurrentUser((prev) => ({
        ...prev,
        storageUsedBytes: prev.storageUsedBytes + addedBytes,
        filesCount: prev.filesCount + uploaded.length,
      }));
      await cloudService.syncUserStorageUsage(session.user.id, nextUsedBytes);

      pushToast(
        'success',
        'Upload complete',
        `${uploaded.length} ${uploaded.length === 1 ? 'file' : 'files'} uploaded to Aleesha Cloud.`
      );
    }

    if (failed.length > 0) {
      pushToast(
        'error',
        'Some uploads failed',
        failed.map((f) => `${f.fileName}: ${f.error}`).join(' | ')
      );
    }

    return { uploaded, failed };
  };

  const handleSubmitUpgradeRequest = async (
    planId: PlanTierId,
    cycle: BillingCycle,
    note: string
  ) => {
    if (!session?.user) return;
    const res = await cloudService.requestPlanUpgrade(
      session.user.id,
      currentUser.planId,
      planId,
      cycle,
      note,
      currentUser.fullName,
      currentUser.email
    );
    if (!res.ok || !res.data) {
      pushToast(
        'error',
        'Upgrade request failed',
        res.error ?? 'Unable to submit upgrade request.'
      );
      return;
    }
    setUpgradeRequests((prev) => [res.data!, ...prev]);
    pushToast(
      'success',
      'Upgrade Request Submitted',
      `Your ${PLAN_MAP[planId].name} plan request has been queued for administrator approval.`
    );
  };

  const isActiveAdmin =
    Boolean(session) && currentUser.role === 'admin' && currentUser.status === 'active';

  const isAdminRoute =
    currentPath === '/admin' ||
    currentPath.startsWith('/admin/') ||
    currentHash === '#/admin' ||
    currentHash.startsWith('#/admin/');

  if (authInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col items-center justify-center p-6">
        <AleeshaLogo />
        <div className="mt-6 flex items-center gap-2.5 text-sm text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  // Strictly protected /admin route — renders Access Denied for any non-admin or logged-out visitor
  if (isAdminRoute) {
    return (
      <>
        <AdminProtectedRoute
          isAuthenticated={Boolean(session)}
          isLoading={authInitializing || profileLoading}
          currentUser={currentUser}
          onGoHome={() => {
            navigatePath('/');
            setViewMode('public');
            setPublicPage('home');
          }}
          onGoDashboard={() => openProtectedDashboard('overview')}
          onGoLogin={() => {
            navigatePath('/');
            setViewMode('public');
            setPublicPage('login');
          }}
        >
          <AdminDashboardPage
            adminUser={currentUser}
            profileTableMissing={profileTableMissing}
            profileError={profileError}
            onOpenSupabaseConfig={() => setSupabaseConfigOpen(true)}
            onRetryProfileCheck={handleRetryProfileCheck}
            onLogout={handleLogout}
            onBackToPublic={() => {
              navigatePath('/');
              setViewMode('public');
              setPublicPage('home');
            }}
            onDownloadFile={handleDownloadFile}
            onNotify={pushToast}
          />
        </AdminProtectedRoute>

        <SupabaseConfigModal
          open={supabaseConfigOpen}
          onClose={() => setSupabaseConfigOpen(false)}
          onApplied={(msg) => pushToast('success', 'Supabase Configuration', msg)}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  const effectiveViewMode: AppViewMode =
    !session && (viewMode === 'dashboard' || viewMode === 'admin')
      ? 'public'
      : viewMode === 'admin' && currentUser.role !== 'admin'
      ? 'dashboard'
      : viewMode === 'dashboard' && isActiveAdmin
      ? 'admin'
      : viewMode;

  const effectivePublicPage: PublicPage =
    !session && (viewMode === 'dashboard' || viewMode === 'admin') ? 'login' : publicPage;

  // 1. Public Landing & Authentication Pages
  if (effectiveViewMode === 'public') {
    return (
      <>
        {effectivePublicPage === 'login' && (
          <LoginPage
            onNavigate={(page) => {
              setAuthRedirectNotice('');
              setPublicPage(page);
            }}
            onAuthSuccess={handleAuthSuccess}
            onOpenSupabaseConfig={() => setSupabaseConfigOpen(true)}
            notice={authRedirectNotice}
          />
        )}

        {effectivePublicPage === 'signup' && (
          <SignUpPage
            onNavigate={(page) => {
              setAuthRedirectNotice('');
              setPublicPage(page);
            }}
            onAuthSuccess={handleAuthSuccess}
            onOpenSupabaseConfig={() => setSupabaseConfigOpen(true)}
          />
        )}

        {effectivePublicPage === 'forgot-password' && (
          <ForgotPasswordPage
            onNavigate={setPublicPage}
            onOpenSupabaseConfig={() => setSupabaseConfigOpen(true)}
          />
        )}

        {effectivePublicPage === 'reset-password' && (
          <ResetPasswordPage
            onNavigate={setPublicPage}
            onPasswordUpdated={() => openProtectedDashboard('overview')}
            onOpenSupabaseConfig={() => setSupabaseConfigOpen(true)}
          />
        )}

        {effectivePublicPage !== 'login' &&
          effectivePublicPage !== 'signup' &&
          effectivePublicPage !== 'forgot-password' &&
          effectivePublicPage !== 'reset-password' && (
            <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
              <LandingNavbar
                currentPage={effectivePublicPage}
                onNavigate={setPublicPage}
                isAuthenticated={Boolean(session)}
                isAdmin={isActiveAdmin}
                onOpenDashboard={() => openProtectedDashboard('overview')}
                onLogout={handleLogout}
              />
              <main className="flex-1">
                {effectivePublicPage === 'home' && (
                  <HomePage
                    onNavigate={setPublicPage}
                    onOpenDashboard={() => openProtectedDashboard('overview')}
                    onSelectPlan={(planId) => handlePlanPurchaseFromLanding(planId)}
                    isAuthenticated={Boolean(session)}
                    isAdmin={isActiveAdmin}
                  />
                )}
                {effectivePublicPage === 'about' && <AboutPage onNavigate={setPublicPage} />}
                {effectivePublicPage === 'services' && (
                  <ServicesPage
                    onNavigate={setPublicPage}
                    onOpenDashboard={() => openProtectedDashboard('overview')}
                  />
                )}
                {effectivePublicPage === 'pricing' && (
                  <PricingPage
                    onNavigate={setPublicPage}
                    onPurchasePlan={(planId, cycle) => handlePlanPurchaseFromLanding(planId, cycle)}
                  />
                )}
                {effectivePublicPage === 'contact' && <ContactPage onNotify={pushToast} />}
              </main>
              <LandingFooter
                onNavigate={setPublicPage}
                onOpenDashboard={() => openProtectedDashboard('overview')}
                isAdmin={isActiveAdmin}
              />
            </div>
          )}

        <SupabaseConfigModal
          open={supabaseConfigOpen}
          onClose={() => setSupabaseConfigOpen(false)}
          onApplied={(msg) => pushToast('success', 'Supabase Configuration', msg)}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  // 2. Protected Admin Console View (via state fallback)
  if (effectiveViewMode === 'admin') {
    return (
      <>
        <AdminProtectedRoute
          isAuthenticated={Boolean(session)}
          isLoading={authInitializing || profileLoading}
          currentUser={currentUser}
          onGoHome={() => {
            navigatePath('/');
            setViewMode('public');
            setPublicPage('home');
          }}
          onGoDashboard={() => openProtectedDashboard('overview')}
          onGoLogin={() => {
            navigatePath('/');
            setViewMode('public');
            setPublicPage('login');
          }}
        >
          <AdminDashboardPage
            adminUser={currentUser}
            profileTableMissing={profileTableMissing}
            profileError={profileError}
            onOpenSupabaseConfig={() => setSupabaseConfigOpen(true)}
            onRetryProfileCheck={handleRetryProfileCheck}
            onLogout={handleLogout}
            onBackToPublic={() => {
              navigatePath('/');
              setViewMode('public');
              setPublicPage('home');
            }}
            onDownloadFile={handleDownloadFile}
            onNotify={pushToast}
          />
        </AdminProtectedRoute>

        <SupabaseConfigModal
          open={supabaseConfigOpen}
          onClose={() => setSupabaseConfigOpen(false)}
          onApplied={(msg) => pushToast('success', 'Supabase Configuration', msg)}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  // Suspended account lockout screen
  if (session && currentUser.status === 'suspended') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full saas-surface rounded-2xl p-8 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">Account Suspended</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Access for <span className="font-semibold text-slate-900">{currentUser.email}</span> has
            been suspended by an administrator. Contact support to reactivate your workspace.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button variant="secondary" onClick={handleLogout}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Protected User Dashboard & File Manager View
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex">
      <DashboardSidebar
        activeSection={dashboardSection}
        onSelectSection={setDashboardSection}
        user={currentUser}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={handleLogout}
        onBackToPublic={() => {
          setViewMode('public');
          setPublicPage('home');
        }}
        onSwitchToAdmin={currentUser.role === 'admin' ? openProtectedAdmin : undefined}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopBar
          activeSection={dashboardSection}
          user={currentUser}
          searchQuery={fileSearchQuery}
          onSearchChange={(q) => {
            setFileSearchQuery(q);
            if (
              q.trim() &&
              dashboardSection !== 'my-files' &&
              dashboardSection !== 'recent-files'
            ) {
              setDashboardSection('my-files');
            }
          }}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          onNewFolder={() => {
            setNewFolderName('');
            setCreateFolderOpen(true);
          }}
          onOpenUpload={() => setDashboardSection('upload-files')}
          onOpenAdmin={
            currentUser.role === 'admin' && currentUser.status === 'active'
              ? openProtectedAdmin
              : undefined
          }
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          <ConnectionBanner
            context="user"
            profileTableMissing={profileTableMissing}
            profileError={profileError}
            onOpenConfig={() => setSupabaseConfigOpen(true)}
            onRetryCheck={handleRetryProfileCheck}
          />

          {dashboardSection === 'overview' && (
            <OverviewView
              user={currentUser}
              files={files}
              folders={folders}
              onNavigateSection={setDashboardSection}
              onOpenFolder={(folderId) => {
                setCurrentFolderId(folderId);
                setDashboardSection('my-files');
              }}
              onDownloadFile={handleDownloadFile}
            />
          )}

          {dashboardSection === 'my-files' && (
            <FileManagerView
              files={files}
              folders={folders}
              currentFolderId={currentFolderId}
              searchQuery={fileSearchQuery}
              onSearchChange={setFileSearchQuery}
              onSelectFolder={setCurrentFolderId}
              onCreateFolderModal={() => {
                setNewFolderName('');
                setCreateFolderOpen(true);
              }}
              onUploadModal={() => setDashboardSection('upload-files')}
              onRenameFile={(file) => {
                setRenameTarget({ kind: 'file', item: file });
                setRenameValue(file.name);
              }}
              onRenameFolder={(folder) => {
                setRenameTarget({ kind: 'folder', item: folder });
                setRenameValue(folder.name);
              }}
              onMoveFile={(file) => {
                setMoveFileTarget(file);
                setMoveDestinationId(file.folderId ?? '');
              }}
              onDeleteFile={(file) => setDeleteTarget({ kind: 'user-file', item: file })}
              onDeleteFolder={(folder) => setDeleteTarget({ kind: 'folder', item: folder })}
              onDownloadFile={handleDownloadFile}
            />
          )}

          {dashboardSection === 'my-folders' && (
            <MyFoldersView
              folders={folders}
              files={files}
              onOpenFolder={(folderId) => {
                setCurrentFolderId(folderId);
                setDashboardSection('my-files');
              }}
              onCreateFolder={() => {
                setNewFolderName('');
                setCreateFolderOpen(true);
              }}
              onRenameFolder={(folder) => {
                setRenameTarget({ kind: 'folder', item: folder });
                setRenameValue(folder.name);
              }}
              onDeleteFolder={(folder) => setDeleteTarget({ kind: 'folder', item: folder })}
            />
          )}

          {dashboardSection === 'recent-files' && (
            <RecentFilesView
              files={files}
              folders={folders}
              searchQuery={fileSearchQuery}
              onDownloadFile={handleDownloadFile}
              onRenameFile={(file) => {
                setRenameTarget({ kind: 'file', item: file });
                setRenameValue(file.name);
              }}
              onMoveFile={(file) => {
                setMoveFileTarget(file);
                setMoveDestinationId(file.folderId ?? '');
              }}
              onDeleteFile={(file) => setDeleteTarget({ kind: 'user-file', item: file })}
            />
          )}

          {dashboardSection === 'upload-files' && (
            <UploadFilesView
              user={currentUser}
              folders={folders}
              defaultFolderId={currentFolderId}
              onExecuteUpload={handleExecuteUpload}
            />
          )}

          {dashboardSection === 'storage-usage' && (
            <StorageUsageView
              user={currentUser}
              files={files}
              onNavigateSection={setDashboardSection}
            />
          )}

          {dashboardSection === 'my-subscription' && (
            <SubscriptionView
              user={currentUser}
              requests={upgradeRequests}
              onNavigateSection={setDashboardSection}
            />
          )}

          {dashboardSection === 'upgrade-plan' && (
            <UpgradePlanView
              user={currentUser}
              onSubmitUpgradeRequest={handleSubmitUpgradeRequest}
            />
          )}

          {dashboardSection === 'settings' && (
            <SettingsProfileView
              user={currentUser}
              onUpdateProfile={handleUpdateProfile}
              onNotify={pushToast}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      {/* Create Folder Modal */}
      <Modal
        open={createFolderOpen}
        onClose={() => setCreateFolderOpen(false)}
        title="Create New Folder"
        description={
          currentFolderId
            ? `Creating subfolder inside ${
                folders.find((f) => f.id === currentFolderId)?.name ?? 'folder'
              }`
            : 'Creating folder in My Drive (Root)'
        }
      >
        <form onSubmit={handleCreateFolderSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-folder-name" className="block text-sm font-medium text-slate-800">
              Folder Name
            </label>
            <input
              id="new-folder-name"
              type="text"
              autoFocus
              required
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="e.g. Client Deliverables"
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="ghost" onClick={() => setCreateFolderOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Folder</Button>
          </div>
        </form>
      </Modal>

      {/* Rename File or Folder Modal */}
      <Modal
        open={renameTarget !== null}
        onClose={() => setRenameTarget(null)}
        title={renameTarget?.kind === 'folder' ? 'Rename Folder' : 'Rename File'}
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <div>
            <label htmlFor="rename-input" className="block text-sm font-medium text-slate-800">
              New Name
            </label>
            <input
              id="rename-input"
              type="text"
              autoFocus
              required
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="ghost" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Name</Button>
          </div>
        </form>
      </Modal>

      {/* Move File Modal */}
      <Modal
        open={moveFileTarget !== null}
        onClose={() => setMoveFileTarget(null)}
        title="Move File to Folder"
        description={moveFileTarget?.name}
      >
        <form onSubmit={handleMoveFileSubmit} className="space-y-4">
          <div>
            <label htmlFor="move-dest" className="block text-sm font-medium text-slate-800">
              Destination Folder
            </label>
            <select
              id="move-dest"
              value={moveDestinationId}
              onChange={(e) => setMoveDestinationId(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">My Drive (Root)</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="ghost" onClick={() => setMoveFileTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">Move File</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteTarget !== null && deleteTarget.kind !== 'admin-file'}
        onClose={() => setDeleteTarget(null)}
        title={deleteTarget?.kind === 'folder' ? 'Delete Folder' : 'Delete File'}
        description="Confirm permanent removal."
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-700">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-slate-900">
              {deleteTarget ? deleteTarget.item.name : ''}
            </span>
            ?
            {deleteTarget?.kind === 'folder' &&
              ' Any files inside will be safely moved up to the parent directory.'}
          </p>
          <div className="flex justify-end gap-2.5">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>

      <SupabaseConfigModal
        open={supabaseConfigOpen}
        onClose={() => setSupabaseConfigOpen(false)}
        onApplied={(msg) => pushToast('success', 'Supabase Configuration', msg)}
      />
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
