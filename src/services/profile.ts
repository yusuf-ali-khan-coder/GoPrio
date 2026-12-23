import type { User } from '@supabase/supabase-js';
import { getSupabaseClient, PROFILES_TABLE } from './supabase';
import type { UserProfile } from '../types';

export interface ProfileResult {
  profile: UserProfile;
  source: 'profiles_table' | 'auth_metadata' | 'default';
  warning: string | null;
}

export const EMPTY_PROFILE: UserProfile = {
  fullName: '',
  currentRole: '',
  background: '',
  careerGoal: '',
  interests: [],
  skillsLearning: [],
  currentObjectives: [],
  preferredOpportunities: [],
  onboardingCompleted: false,
  updatedAt: null,
};

function normalizeStringList(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function profileFromMetadata(user: User): UserProfile {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const saved = (meta.goprio_profile ?? {}) as Record<string, unknown>;

  return {
    fullName: String(saved.fullName ?? meta.full_name ?? meta.name ?? '').trim(),
    currentRole: String(saved.currentRole ?? '').trim(),
    background: String(saved.background ?? '').trim(),
    careerGoal: String(saved.careerGoal ?? '').trim(),
    interests: normalizeStringList(saved.interests),
    skillsLearning: normalizeStringList(saved.skillsLearning),
    currentObjectives: normalizeStringList(saved.currentObjectives),
    preferredOpportunities: normalizeStringList(saved.preferredOpportunities),
    onboardingCompleted: Boolean(saved.onboardingCompleted),
    updatedAt: (saved.updatedAt as string | undefined) ?? null,
  };
}

/**
 * Loads the authenticated user's profile.
 * First attempts the Supabase `profiles` table; if that table or columns do not
 * exist yet in the project schema, falls back honestly to Supabase Auth user_metadata
 * scoped exclusively to the authenticated user.
 */
export async function loadUserProfile(user: User): Promise<ProfileResult> {
  const supabase = getSupabaseClient();
  const metaProfile = profileFromMetadata(user);

  if (!supabase) {
    return { profile: metaProfile, source: 'auth_metadata', warning: null };
  }

  try {
    const { data, error } = await supabase
      .from(PROFILES_TABLE)
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      return {
        profile: metaProfile,
        source: 'auth_metadata',
        warning: `Using Supabase Auth metadata because "${PROFILES_TABLE}" table could not be queried (${error.message}).`,
      };
    }

    if (!data) {
      return {
        profile: metaProfile,
        source: metaProfile.onboardingCompleted ? 'auth_metadata' : 'default',
        warning: null,
      };
    }

    const row = data as Record<string, unknown>;
    return {
      profile: {
        fullName: String(row.full_name ?? metaProfile.fullName ?? '').trim(),
        currentRole: String(row.current_role ?? metaProfile.currentRole ?? '').trim(),
        background: String(row.background ?? metaProfile.background ?? '').trim(),
        careerGoal: String(row.career_goal ?? metaProfile.careerGoal ?? '').trim(),
        interests: normalizeStringList(row.interests ?? metaProfile.interests),
        skillsLearning: normalizeStringList(row.skills_learning ?? metaProfile.skillsLearning),
        currentObjectives: normalizeStringList(row.current_objectives ?? metaProfile.currentObjectives),
        preferredOpportunities: normalizeStringList(
          row.preferred_opportunities ?? metaProfile.preferredOpportunities
        ),
        onboardingCompleted: Boolean(row.onboarding_completed ?? metaProfile.onboardingCompleted),
        updatedAt: (row.updated_at as string | undefined) ?? metaProfile.updatedAt ?? null,
      },
      source: 'profiles_table',
      warning: null,
    };
  } catch (err) {
    return {
      profile: metaProfile,
      source: 'auth_metadata',
      warning: err instanceof Error ? err.message : 'Could not load profile table.',
    };
  }
}

/**
 * Saves the authenticated user's profile.
 * Writes to Supabase Auth user_metadata (always available for authenticated users)
 * and attempts to upsert the `profiles` table if it exists in the database schema.
 */
export async function saveUserProfile(
  user: User,
  profile: UserProfile
): Promise<{ ok: boolean; source: 'profiles_table' | 'auth_metadata'; warning: string | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      source: 'auth_metadata',
      warning: null,
      error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    };
  }

  const timestamp = new Date().toISOString();
  const payload: UserProfile = {
    ...profile,
    updatedAt: timestamp,
  };

  // Always persist in Supabase Auth user_metadata for immediate authenticated persistence
  const { error: authError } = await supabase.auth.updateUser({
    data: {
      full_name: payload.fullName,
      goprio_profile: payload,
    },
  });

  if (authError) {
    return {
      ok: false,
      source: 'auth_metadata',
      warning: null,
      error: authError.message,
    };
  }

  // Also attempt to sync to the dedicated `profiles` table if present
  try {
    const { error: tableError } = await supabase.from(PROFILES_TABLE).upsert(
      {
        user_id: user.id,
        full_name: payload.fullName,
        current_role: payload.currentRole,
        background: payload.background,
        career_goal: payload.careerGoal,
        interests: payload.interests,
        skills_learning: payload.skillsLearning,
        current_objectives: payload.currentObjectives,
        preferred_opportunities: payload.preferredOpportunities,
        onboarding_completed: payload.onboardingCompleted,
        updated_at: timestamp,
      },
      { onConflict: 'user_id' }
    );

    if (tableError) {
      return {
        ok: true,
        source: 'auth_metadata',
        warning: `Saved to your Supabase account metadata. Table "${PROFILES_TABLE}" was not updated (${tableError.message}). Create the profiles table in Supabase to enable relational profile storage for n8n.`,
        error: null,
      };
    }

    return { ok: true, source: 'profiles_table', warning: null, error: null };
  } catch {
    return {
      ok: true,
      source: 'auth_metadata',
      warning: `Saved to your Supabase account metadata. Verify that "${PROFILES_TABLE}" exists with RLS enabled for dynamic n8n sync.`,
      error: null,
    };
  }
}
