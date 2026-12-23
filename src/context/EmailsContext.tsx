import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  computeDashboardMetrics,
  fetchUserEmails,
  updateEmailStatus,
  type EmailReviewStatus,
} from '../services/emails';
import { ANALYSIS_TABLE, EMAILS_TABLE, getSupabaseClient } from '../services/supabase';
import type { DashboardMetrics, EmailWithAnalysis } from '../types';
import { useAuth } from './AuthContext';

interface EmailsContextValue {
  emails: EmailWithAnalysis[];
  loading: boolean;
  error: string | null;
  warnings: string[];
  metrics: DashboardMetrics;
  lastSyncedAt: string | null;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  refreshEmails: () => Promise<void>;
  setEmailStatus: (
    emailId: string,
    status: EmailReviewStatus
  ) => Promise<{ ok: boolean; error: string | null }>;
}

const EmailsContext = createContext<EmailsContextValue | null>(null);

const AUTO_REFRESH_INTERVAL_MS = 30_000;

export const EmailsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, configured } = useAuth();
  const [emails, setEmails] = useState<EmailWithAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const inFlightRef = useRef(false);

  const loadEmails = useCallback(
    async (silent: boolean) => {
      if (!user || !configured) {
        setEmails([]);
        setError(null);
        setWarnings([]);
        return;
      }

      if (inFlightRef.current) return;
      inFlightRef.current = true;

      if (!silent) {
        setLoading(true);
      }
      setError(null);

      try {
        const result = await fetchUserEmails(user.id);
        setEmails(result.emails);
        setError(result.error);
        setWarnings(result.warnings);
        setLastSyncedAt(new Date().toISOString());
      } finally {
        inFlightRef.current = false;
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [user, configured]
  );

  const refreshEmails = useCallback(() => loadEmails(false), [loadEmails]);

  const setEmailStatus = useCallback(
    async (emailId: string, status: EmailReviewStatus) => {
      if (!user || !configured) {
        return { ok: false, error: 'You must be signed in to update status.' };
      }

      const previous = emails;
      // Optimistic UI update
      setEmails((curr) =>
        curr.map((item) => (item.id === emailId ? { ...item, status } : item))
      );

      const res = await updateEmailStatus(user.id, emailId, status);
      if (!res.ok) {
        // Roll back if Supabase rejects the update (e.g., missing UPDATE policy)
        setEmails(previous);
      }
      return res;
    },
    [user, configured, emails]
  );

  // Initial fetch when user or configuration changes
  useEffect(() => {
    void loadEmails(false);
  }, [loadEmails]);

  // Live updates: Supabase Realtime subscription + 30s silent fallback poll
  useEffect(() => {
    if (!user || !configured) return;

    const supabase = getSupabaseClient();
    const timerId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadEmails(true);
      }
    }, AUTO_REFRESH_INTERVAL_MS);

    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;
    if (supabase) {
      channel = supabase
        .channel(`goprio-live-${user.id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: EMAILS_TABLE,
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            void loadEmails(true);
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: ANALYSIS_TABLE,
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            void loadEmails(true);
          }
        )
        .subscribe();
    }

    return () => {
      window.clearInterval(timerId);
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [user, configured, loadEmails]);

  const metrics = useMemo(() => computeDashboardMetrics(emails), [emails]);

  return (
    <EmailsContext.Provider
      value={{
        emails,
        loading,
        error,
        warnings,
        metrics,
        lastSyncedAt,
        globalSearch,
        setGlobalSearch,
        refreshEmails,
        setEmailStatus,
      }}
    >
      {children}
    </EmailsContext.Provider>
  );
};

export function useEmails(): EmailsContextValue {
  const ctx = useContext(EmailsContext);
  if (!ctx) throw new Error('useEmails must be used within EmailsProvider');
  return ctx;
}
