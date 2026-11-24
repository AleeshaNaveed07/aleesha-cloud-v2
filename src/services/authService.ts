import { Session, User } from '@supabase/supabase-js';
import { PLAN_MAP } from '../constants/plans';
import {
  ensureAuthenticatedSession,
  getSupabaseClient,
  SUPABASE_NOT_CONNECTED_MESSAGE,
} from '../lib/supabase';
import { AccountStatus, PlanTierId, UserProfile, UserRole } from '../types/cloud';

export interface AuthResult<T = void> {
  ok: boolean;
  connected: boolean;
  data?: T;
  error?: string;
}

export interface ProfileFetchResult {
  profile: UserProfile;
  tableMissing: boolean;
  profileError?: string;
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

function mapProfileRow(row: ProfileRow): UserProfile {
  const normalizedPlan = (row.plan_id ?? '').trim().toLowerCase();
  const planId: PlanTierId =
    normalizedPlan === 'silver' || normalizedPlan === 'gold' ? normalizedPlan : 'beginner';
  const role: UserRole =
    (row.role ?? '').trim().toLowerCase() === 'admin' ? 'admin' : 'user';
  const status: AccountStatus =
    (row.status ?? '').trim().toLowerCase() === 'suspended' ? 'suspended' : 'active';
  const plan = PLAN_MAP[planId];

  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    organization: row.organization ?? '',
    role,
    status,
    planId,
    storageUsedBytes: Number(row.storage_used_bytes ?? 0),
    storageQuotaBytes: plan.storageQuotaBytes,
    filesCount: 0,
    foldersCount: 0,
    createdAt: row.created_at,
    lastActiveAt: row.last_active_at,
  };
}

function fallbackProfileFromAuthUser(user: User, fullNameOverride?: string): UserProfile {
  const metadataName =
    fullNameOverride ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.email ? user.email.split('@')[0] : 'Aleesha Cloud User');

  return {
    id: user.id,
    fullName: metadataName,
    email: user.email ?? '',
    organization: (user.user_metadata?.organization as string | undefined) ?? '',
    role: 'user',
    status: 'active',
    planId: 'beginner',
    storageUsedBytes: 0,
    storageQuotaBytes: PLAN_MAP.beginner.storageQuotaBytes,
    filesCount: 0,
    foldersCount: 0,
    createdAt: user.created_at ?? new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  };
}

export const authService = {
  async getSession(): Promise<AuthResult<{ session: Session | null }>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: true, connected: false, data: { session: null } };
    }
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      return { ok: false, connected: true, error: error.message };
    }
    return { ok: true, connected: true, data: { session: data.session } };
  },

  async signUp(
    fullName: string,
    email: string,
    password: string
  ): Promise<
    AuthResult<{
      user: User;
      session: Session | null;
      needsEmailConfirmation: boolean;
    }>
  > {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: window.location.origin,
        },
      });

      if (error || !data.user) {
        return {
          ok: false,
          connected: true,
          error: error?.message ?? 'Unable to create your account.',
        };
      }

      if (data.session) {
        await authService.ensureProfile(data.user, fullName, data.session);
      }

      return {
        ok: true,
        connected: true,
        data: {
          user: data.user,
          session: data.session,
          needsEmailConfirmation: !data.session,
        },
      };
    } catch (err) {
      return {
        ok: false,
        connected: true,
        error:
          err instanceof Error
            ? err.message
            : 'Network error communicating with Supabase Auth. Check your Supabase Project URL and Publishable Key.',
      };
    }
  },

  async signIn(
    email: string,
    password: string
  ): Promise<AuthResult<{ user: User; session: Session }>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user || !data.session) {
        return {
          ok: false,
          connected: true,
          error: error?.message ?? 'Invalid email or password.',
        };
      }

      // Ensure the client immediately applies the returned JWT session before subsequent DB calls
      await ensureAuthenticatedSession(supabase, data.session);

      return {
        ok: true,
        connected: true,
        data: { user: data.user, session: data.session },
      };
    } catch (err) {
      return {
        ok: false,
        connected: true,
        error:
          err instanceof Error
            ? err.message
            : 'Network error communicating with Supabase Auth. Verify your Supabase credentials.',
      };
    }
  },

  async signOut(): Promise<AuthResult> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: true, connected: false };
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { ok: false, connected: true, error: error.message };
    }
    return { ok: true, connected: true };
  },

  async sendPasswordReset(email: string): Promise<AuthResult> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    try {
      const redirectTo = `${window.location.origin}/update-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      if (error) {
        return { ok: false, connected: true, error: error.message };
      }
      return { ok: true, connected: true };
    } catch (err) {
      return {
        ok: false,
        connected: true,
        error:
          err instanceof Error
            ? err.message
            : 'Network error reaching Supabase Auth. Check your Project URL.',
      };
    }
  },

  async updatePassword(newPassword: string): Promise<AuthResult> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }
    try {
      const activeSession = await ensureAuthenticatedSession(supabase);
      if (!activeSession) {
        return {
          ok: false,
          connected: true,
          error:
            'Your password recovery session is missing or expired. Request a new password reset link.',
        };
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { ok: false, connected: true, error: error.message };
      }
      return { ok: true, connected: true };
    } catch (err) {
      return {
        ok: false,
        connected: true,
        error:
          err instanceof Error
            ? err.message
            : 'Unable to update password. Please request a fresh recovery link.',
      };
    }
  },

  async ensureProfile(
    authUser: User,
    fullNameOverride?: string,
    sessionOverride?: Session | null
  ): Promise<AuthResult<ProfileFetchResult>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return {
        ok: false,
        connected: false,
        error: SUPABASE_NOT_CONNECTED_MESSAGE,
      };
    }

    const activeSession = await ensureAuthenticatedSession(supabase, sessionOverride);
    if (!activeSession?.access_token) {
      return {
        ok: true,
        connected: true,
        data: {
          profile: fallbackProfileFromAuthUser(authUser, fullNameOverride),
          tableMissing: false,
          profileError: 'No active authenticated JWT token found. Please sign in again.',
        },
      };
    }

    const { data: existing, error: selectError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (selectError) {
      const msg = selectError.message || 'Unable to query public.profiles.';
      const missingTable =
        selectError.code === '42P01' ||
        selectError.code === 'PGRST205' ||
        /relation ["']?(?:public\.)?profiles["']? does not exist|could not find the table ['"]?(?:public\.)?profiles['"]?/i.test(
          msg
        );

      return {
        ok: true,
        connected: true,
        data: {
          profile: fallbackProfileFromAuthUser(authUser, fullNameOverride),
          tableMissing: missingTable,
          profileError: missingTable ? undefined : msg,
        },
      };
    }

    if (existing) {
      return {
        ok: true,
        connected: true,
        data: {
          profile: mapProfileRow(existing as ProfileRow),
          tableMissing: false,
        },
      };
    }

    const fallback = fallbackProfileFromAuthUser(authUser, fullNameOverride);
    const { data: inserted, error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: authUser.id,
        full_name: fallback.fullName,
        email: fallback.email,
        organization: fallback.organization,
        role: 'user',
        status: 'active',
        plan_id: 'beginner',
      })
      .select('*')
      .single();

    if (insertError || !inserted) {
      return {
        ok: true,
        connected: true,
        data: {
          profile: fallback,
          tableMissing: false,
          profileError:
            insertError?.message ??
            'Profile row not found for this user. Run supabase/schema.sql to backfill profiles.',
        },
      };
    }

    return {
      ok: true,
      connected: true,
      data: {
        profile: mapProfileRow(inserted as ProfileRow),
        tableMissing: false,
      },
    };
  },

  async updateProfile(
    userId: string,
    updates: { fullName: string; organization: string }
  ): Promise<AuthResult<UserProfile>> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, connected: false, error: SUPABASE_NOT_CONNECTED_MESSAGE };
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: updates.fullName,
        organization: updates.organization,
        last_active_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select('*')
      .single();

    if (error || !data) {
      return {
        ok: false,
        connected: true,
        error: error?.message ?? 'Unable to update profile in database.',
      };
    }

    return {
      ok: true,
      connected: true,
      data: mapProfileRow(data as ProfileRow),
    };
  },
};
