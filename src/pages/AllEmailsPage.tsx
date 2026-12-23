import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useEmails } from '../context/EmailsContext';
import { PriorityBadge, PriorityScore } from '../components/common/PriorityBadge';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../components/common/States';
import { FilterDropdown, SearchBar } from '../components/common/SearchFilterControls';
import { formatDate } from '../utils/priority';

export const AllEmailsPage: React.FC = () => {
  const { emails, loading, error, refreshEmails, globalSearch, setGlobalSearch } = useEmails();
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState<'date-desc' | 'score-desc'>('date-desc');

  const rows = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const list = emails.filter((e) => {
      if (!q) return true;
      return [e.subject, e.senderName, e.senderEmail, e.analysis?.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
    return list.sort((a, b) => {
      if (sortBy === 'score-desc') {
        return (b.analysis?.priorityScore ?? -1) - (a.analysis?.priorityScore ?? -1);
      }
      const ta = a.receivedAt ? new Date(a.receivedAt).getTime() : 0;
      const tb = b.receivedAt ? new Date(b.receivedAt).getTime() : 0;
      return tb - ta;
    });
  }, [emails, globalSearch, sortBy]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            All Emails
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Complete table of emails retrieved from your Supabase account.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {rows.length} total
        </span>
      </div>

      {error && <ErrorBanner message={error} onRetry={refreshEmails} />}

      <div className="gp-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <SearchBar value={globalSearch} onChange={setGlobalSearch} className="flex-1" />
        <FilterDropdown
          label="Sort emails"
          value={sortBy}
          onChange={(v) => setSortBy(v as 'date-desc' | 'score-desc')}
          options={[
            { label: 'Newest Received', value: 'date-desc' },
            { label: 'Highest Priority', value: 'score-desc' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No emails found"
          description="Your Supabase emails table has no matching records for your authenticated account."
          actionLabel="Refresh"
          onAction={refreshEmails}
        />
      ) : (
        <div className="gp-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Sender</th>
                  <th className="px-4 py-3 font-semibold">Subject</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Score</th>
                  <th className="px-4 py-3 font-semibold">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {rows.map((email) => (
                  <tr
                    key={email.id}
                    onClick={() => navigate(`/app/emails/${email.id}`)}
                    className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {email.senderName}
                      </p>
                      <p className="max-w-[180px] truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {email.senderEmail}
                      </p>
                    </td>
                    <td className="max-w-[320px] px-4 py-3.5">
                      <p className="truncate font-medium text-slate-900 dark:text-white">
                        {email.subject}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {email.analysis?.category || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <PriorityBadge label={email.analysis?.priorityLabel ?? null} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PriorityScore
                        score={email.analysis?.priorityScore}
                        label={email.analysis?.priorityLabel ?? null}
                        size="sm"
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-500 dark:text-slate-400">
                      {formatDate(email.receivedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
