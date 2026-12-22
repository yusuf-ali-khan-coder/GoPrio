import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { computeDashboardMetrics, fetchUserEmails } from '../services/emails';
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
}

const EmailsContext = createContext<EmailsContextValue | null>(null);

export const EmailsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, configured } = useAuth();
  const [emails, setEmails] = useState<EmailWithAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');

  const refreshEmails = useCallback(async () => {
    if (!user || !configured) {
      setEmails([]);
      setError(null);
      setWarnings([]);
      return;
    }

    setLoading(true);
    setError(null);
    const result = await fetchUserEmails(user.id);
    setEmails(result.emails);
    setError(result.error);
    setWarnings(result.warnings);
    setLastSyncedAt(new Date().toISOString());
    setLoading(false);
  }, [user, configured]);

  useEffect(() => {
    refreshEmails();
  }, [refreshEmails]);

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
