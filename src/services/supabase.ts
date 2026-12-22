import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Table names matching the existing n8n → Supabase backend.
 * Can be overridden with environment variables without editing source code.
 */
export const EMAILS_TABLE =
  (import.meta.env.VITE_SUPABASE_EMAILS_TABLE as string | undefined)?.trim() || 'emails';

export const ANALYSIS_TABLE =
  (import.meta.env.VITE_SUPABASE_ANALYSIS_TABLE as string | undefined)?.trim() || 'email_analysis';

export const PROFILES_TABLE =
  (import.meta.env.VITE_SUPABASE_PROFILES_TABLE as string | undefined)?.trim() || 'profiles';

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      SUPABASE_URL.trim().startsWith('http') &&
      SUPABASE_ANON_KEY.trim().length > 10
  );
}

let cachedClient: SupabaseClient | null = null;

/**
 * Returns the singleton Supabase client configured for real authentication
 * with session persistence and automatic token refresh.
 * Never uses service-role keys in frontend code.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL!.trim(), SUPABASE_ANON_KEY!.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
