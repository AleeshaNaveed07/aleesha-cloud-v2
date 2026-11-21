import { createClient, Session, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConnectionConfig {
  url: string;
  publicKey: string;
  source: 'env' | 'custom' | 'none';
}

export interface CredentialValidationResult {
  valid: boolean;
  cleanUrl: string;
  cleanKey: string;
  error?: string;
}

const STORAGE_KEY = 'aleesha_cloud_supabase_config_v1';

function isPlaceholderEnvValue(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    !normalized ||
    normalized === 'your-supabase-project-url' ||
    normalized === 'your_supabase_project_url' ||
    normalized === 'your-supabase-anon-key' ||
    normalized === 'your_supabase_anon_key' ||
    normalized === 'my_supabase_url' ||
    normalized === 'my_supabase_anon_key'
  );
}

function getEnvConfig(): { url: string; publicKey: string } {
  const rawUrl = ((import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '').trim();
  const rawKey = (
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
    ''
  ).trim();
  return {
    url: isPlaceholderEnvValue(rawUrl) ? '' : rawUrl,
    publicKey: isPlaceholderEnvValue(rawKey) ? '' : rawKey,
  };
}

function getStoredConfig(): { url: string; publicKey: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { url?: unknown; publicKey?: unknown };
    if (typeof parsed.url === 'string' && typeof parsed.publicKey === 'string') {
      const url = parsed.url.trim();
      const publicKey = parsed.publicKey.trim();
      if (url && publicKey) {
        return { url, publicKey };
      }
    }
    return null;
  } catch {
    return null;
  }
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function validateSupabaseCredentials(
  rawUrl: string,
  rawKey: string
): CredentialValidationResult {
  const cleanUrl = rawUrl.trim().replace(/\/+$/, '');
  const cleanKey = rawKey.trim();

  if (!cleanUrl) {
    return {
      valid: false,
      cleanUrl,
      cleanKey,
      error: 'Please enter your Supabase Project URL (e.g. https://xyzcompany.supabase.co).',
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(cleanUrl);
  } catch {
    return {
      valid: false,
      cleanUrl,
      cleanKey,
      error: 'Invalid Supabase Project URL format. It must start with https://',
    };
  }

  const isLocalHost =
    parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1';
  if (parsedUrl.protocol !== 'https:' && !(isLocalHost && parsedUrl.protocol === 'http:')) {
    return {
      valid: false,
      cleanUrl,
      cleanKey,
      error: 'Supabase Project URL must use HTTPS (except localhost for local development).',
    };
  }

  if (!cleanKey) {
    return {
      valid: false,
      cleanUrl,
      cleanKey,
      error: 'Please enter your Supabase Publishable or Anon public key.',
    };
  }

  if (/\s/.test(cleanKey)) {
    return {
      valid: false,
      cleanUrl,
      cleanKey,
      error: 'The Publishable/Anon key must not contain spaces or line breaks.',
    };
  }

  // Strictly block secret / service_role keys in frontend configuration
  if (cleanKey.startsWith('sb_secret_')) {
    return {
      valid: false,
      cleanUrl,
      cleanKey,
      error:
        'Secret keys (sb_secret_...) must never be used in frontend code. Enter your public Publishable or Anon key instead.',
    };
  }

  if (cleanKey.startsWith('eyJ')) {
    const payload = decodeJwtPayload(cleanKey);
    if (!payload) {
      return {
        valid: false,
        cleanUrl,
        cleanKey,
        error: 'The entered JWT key appears malformed. Copy the complete Anon/Publishable key.',
      };
    }
    if (payload.role === 'service_role') {
      return {
        valid: false,
        cleanUrl,
        cleanKey,
        error:
          'Security error: You entered a service_role secret key. Never expose service-role keys in the browser—use your public anon/publishable key only.',
      };
    }
  } else if (!cleanKey.startsWith('sb_publishable_') || cleanKey.length < 24) {
    return {
      valid: false,
      cleanUrl,
      cleanKey,
      error:
        'Invalid key format. Expected a Supabase publishable key (sb_publishable_...) or anon JWT key (eyJ...).',
    };
  }

  return { valid: true, cleanUrl, cleanKey };
}

export async function verifySupabaseConnection(
  cleanUrl: string,
  cleanKey: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const headers: Record<string, string> = {
      apikey: cleanKey,
    };
    if (cleanKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${cleanKey}`;
    }

    const response = await fetch(`${cleanUrl}/auth/v1/settings`, {
      method: 'GET',
      headers,
    });

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        error:
          'Supabase rejected this key (HTTP ' +
          response.status +
          '). Verify that you copied the Publishable/Anon key from the same Supabase project.',
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        error: `Supabase returned HTTP ${response.status}. Verify your Project URL and API settings.`,
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Could not reach this Supabase Project URL. Check for typos, network blocks, or CORS restrictions.',
    };
  }
}

let activeConfig: SupabaseConnectionConfig = { url: '', publicKey: '', source: 'none' };
let activeClient: SupabaseClient | null = null;
const configListeners = new Set<() => void>();

function createConfiguredClient(url: string, publicKey: string): SupabaseClient {
  return createClient(url, publicKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    global: {
      headers: {
        'X-Client-Info': 'aleesha-cloud-web',
      },
    },
  });
}

/**
 * Ensures the active Supabase client holds a fresh, non-expired authenticated JWT session
 * before issuing PostgREST/Storage queries.
 */
export async function ensureAuthenticatedSession(
  client: SupabaseClient | null = getSupabaseClient(),
  sessionOverride?: Session | null
): Promise<Session | null> {
  if (!client) return null;

  if (sessionOverride?.access_token && sessionOverride?.refresh_token) {
    const { data: currentData } = await client.auth.getSession();
    if (!currentData.session || currentData.session.access_token !== sessionOverride.access_token) {
      await client.auth.setSession({
        access_token: sessionOverride.access_token,
        refresh_token: sessionOverride.refresh_token,
      });
    }
  }

  const { data } = await client.auth.getSession();
  const session = data.session ?? sessionOverride ?? null;
  if (!session) return null;

  const expiresAt = session.expires_at ?? 0;
  const nowSec = Math.floor(Date.now() / 1000);
  if (expiresAt > 0 && expiresAt - nowSec < 30 && session.refresh_token) {
    const { data: refreshed } = await client.auth.refreshSession();
    return refreshed.session ?? session;
  }

  return session;
}

function initializeFromSources(): void {
  const env = getEnvConfig();
  const stored = getStoredConfig();

  // Always prioritize saved browser configuration (localStorage) when .env variables are missing
  // or when the user explicitly saved a custom configuration via Connection Settings.
  if (stored) {
    const storedCheck = validateSupabaseCredentials(stored.url, stored.publicKey);
    if (storedCheck.valid) {
      activeConfig = {
        url: storedCheck.cleanUrl,
        publicKey: storedCheck.cleanKey,
        source: 'custom',
      };
      activeClient = createConfiguredClient(storedCheck.cleanUrl, storedCheck.cleanKey);
      return;
    }
  }

  if (env.url || env.publicKey) {
    const envCheck = validateSupabaseCredentials(env.url, env.publicKey);
    if (envCheck.valid) {
      activeConfig = {
        url: envCheck.cleanUrl,
        publicKey: envCheck.cleanKey,
        source: 'env',
      };
      activeClient = createConfiguredClient(envCheck.cleanUrl, envCheck.cleanKey);
      return;
    }
  }

  activeConfig = { url: env.url, publicKey: env.publicKey, source: 'none' };
  activeClient = null;
}

initializeFromSources();

function notifyListeners(): void {
  configListeners.forEach((listener) => listener());
}

export function subscribeSupabaseConfig(listener: () => void): () => void {
  configListeners.add(listener);
  return () => {
    configListeners.delete(listener);
  };
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!activeClient) {
    initializeFromSources();
  }
  return activeClient;
}

export function getSupabaseConfig(): SupabaseConnectionConfig {
  if (activeConfig.source === 'none') {
    initializeFromSources();
  }
  return activeConfig;
}

export function isSupabaseReady(): boolean {
  return getSupabaseClient() !== null;
}

export function reinitializeSupabaseClient(): SupabaseClient | null {
  initializeFromSources();
  notifyListeners();
  return activeClient;
}

export function saveCustomSupabaseConfig(
  url: string,
  publicKey: string
): CredentialValidationResult {
  const check = validateSupabaseCredentials(url, publicKey);
  if (!check.valid) return check;

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ url: check.cleanUrl, publicKey: check.cleanKey })
    );
  }
  initializeFromSources();
  notifyListeners();
  return check;
}

export function resetCustomSupabaseConfig(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  initializeFromSources();
  notifyListeners();
}

export const SUPABASE_NOT_CONNECTED_MESSAGE =
  'Supabase is not connected yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or use Supabase Connection Settings) to connect.';
